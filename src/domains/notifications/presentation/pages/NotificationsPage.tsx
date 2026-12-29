import { useState } from 'react';
import { useAuthStore } from '@/core/auth/auth.store';
import { PERMISSIONS } from '@/core/auth/permissions.constants';
import { NotificationType, NotificationChannel } from '../../domain/enums/notification-type.enum';
import {
  useNotifications,
  useMarkAllNotificationsRead,
  useBroadcastNotification,
} from '../../application/use-cases/useNotifications';
import { useMarkNotificationRead } from '../../application/use-cases/useMarkNotificationRead';
import { NotificationList } from '../components/NotificationList';
import { NotificationBadge } from '../components/NotificationBadge';
import { Button } from '@/shared/ui/button';
import { Form, FormGrid, FormActions } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Modal } from '@/shared/ui/modal';
import { Pagination } from '@/shared/ui/pagination';
import { Select } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import { FilterSelect } from '@/shared/ui/filter';
import { HeaderBanner } from '@/layouts/components';

export function NotificationsPage() {
  const canBroadcast = useAuthStore((state) => state.hasPermission(PERMISSIONS.NOTIFICATIONS_WRITE));
  const canViewAll = useAuthStore((state) => state.hasPermission(PERMISSIONS.NOTIFICATIONS_READ));

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'system' | 'email'>('all');
  const [showAll, setShowAll] = useState(false);
  const isAdminView = canViewAll && showAll;
  const [page, setPage] = useState(1);
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);

  // Broadcast form states
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [broadcastChannel, setBroadcastChannel] = useState<string>(NotificationChannel.IN_APP);
  const [broadcastType, setBroadcastType] = useState<string>(NotificationType.IN_APP);

  const emailBroadcast = broadcastChannel === NotificationChannel.EMAIL;
  const [confirmEmail, setConfirmEmail] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useNotifications(
    {
      isUnread: activeFilter === 'unread' ? true : undefined,
      type: activeFilter === 'system' ? 'system' : undefined,
      channel: activeFilter === 'email' ? NotificationChannel.EMAIL : undefined,
      page,
      limit: 15,
    },
    isAdminView,
  );

  const markAllMutation = useMarkAllNotificationsRead();
  const markReadMutation = useMarkNotificationRead();
  const broadcastMutation = useBroadcastNotification();

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastBody.trim() || broadcastMutation.isPending || (emailBroadcast && !confirmEmail)) return;

    broadcastMutation.mutate({
      subject: broadcastSubject.trim() || undefined,
      body: broadcastBody.trim(),
      channel: broadcastChannel,
      type: emailBroadcast ? NotificationType.EMAIL : broadcastType,
    }, {
      onSuccess: () => {
        setBroadcastSubject('');
        setBroadcastBody('');
        setConfirmEmail(false);
        setIsBroadcastModalOpen(false);
      },
    });
  };

  const notifications = data?.items || [];
  const unreadCount = notifications.filter((n) => !n.readAt && n.status !== 'read').length;

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header Banner */}
      <HeaderBanner
        title="Notifications & Alerts Center"
        description="System announcements, administrative security notices, and platform updates dispatch console."
      />

      {/* Filter Toolbar & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-concrete-200 bg-white p-4 dark:border-carbon-800 dark:bg-carbon-900">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="w-full sm:w-52">
            <FilterSelect
              aria-label="Filter notifications by alert status"
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value as typeof activeFilter);
                setPage(1);
              }}
              options={[
                { value: 'all', label: 'All Alerts' },
                { value: 'unread', label: 'Unread', count: unreadCount },
                { value: 'system', label: 'System Notices' },
                { value: 'email', label: 'Email notifications' },
              ]}
            />
          </div>

          {canViewAll && (
            <div className="w-full sm:w-56">
              <FilterSelect
                aria-label="Filter notifications feed scope"
                value={isAdminView ? 'system' : 'personal'}
                onChange={(e) => {
                  setShowAll(e.target.value === 'system');
                  setPage(1);
                }}
                options={[
                  { value: 'personal', label: 'My Feed' },
                  { value: 'system', label: 'System-Wide Feed (Admin)' },
                ]}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <NotificationBadge count={unreadCount} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => void refetch()}
          >
            Refresh feed
          </Button>
          {!isAdminView && unreadCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              disabled={markAllMutation.isPending}
              className="text-xs"
            >
              Mark all as read
            </Button>
          )}

          {canBroadcast && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                broadcastMutation.reset();
                setConfirmEmail(false);
                setIsBroadcastModalOpen(true);
              }}
              className="text-xs"
            >
              Broadcast Notice
            </Button>
          )}
        </div>
      </div>

      {broadcastMutation.isSuccess && 'queued' in broadcastMutation.data && (
        <p role="status" className="text-sm font-medium">
          Queued {broadcastMutation.data.queued} email notifications.
          {canViewAll && ' Check the admin feed for delivery status.'}
        </p>
      )}

      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error.message}</p>}

      {/* Notifications List Stream */}
      <NotificationList
        notifications={notifications}
        isLoading={isLoading}
        onMarkRead={isAdminView ? undefined : (id) => markReadMutation.mutate(id)}
        onMarkAllRead={isAdminView ? undefined : () => markAllMutation.mutate()}
        emptyMessage={
          activeFilter === 'unread'
            ? 'No unread notifications right now.'
            : 'No notifications in this feed.'
        }
      />

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex justify-center pt-4">
          <Pagination
            page={page}
            limit={15}
            total={data.total}
            totalPages={data.totalPages}
            onPageChange={(newPage) => setPage(newPage)}
          />
        </div>
      )}

      {/* Admin System Broadcast Modal */}
      {canBroadcast && isBroadcastModalOpen && (
        <Modal
          isOpen={isBroadcastModalOpen}
          onClose={() => { if (!broadcastMutation.isPending) setIsBroadcastModalOpen(false); }}
          title="System Notification Broadcast"
          size="lg"
        >
          <Form onSubmit={handleBroadcast} className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Broadcast an immediate notification or system announcement to all active users.
            </p>

            <Input
              id="broadcast-subject-input"
              label="Subject"
              type="text"
              disabled={broadcastMutation.isPending}
              value={broadcastSubject}
              onChange={(e) => setBroadcastSubject(e.target.value)}
              placeholder="e.g. Scheduled Maintenance Notice"
            />

            <FormGrid>
              <Select
                id="broadcast-channel-select"
                label="Channel"
                value={broadcastChannel}
                disabled={broadcastMutation.isPending}
                onChange={(e) => {
                  setBroadcastChannel(e.target.value);
                  setConfirmEmail(false);
                }}
                options={[
                  { value: NotificationChannel.IN_APP, label: 'In-App Notification' },
                  { value: NotificationChannel.EMAIL, label: 'Email Broadcast' },
                  { value: NotificationChannel.PUSH, label: 'Push Notification' },
                  { value: NotificationChannel.SMS, label: 'SMS Dispatch' },
                ]}
              />

              <Select
                id="broadcast-type-select"
                label="Notification Type"
                value={emailBroadcast ? NotificationType.EMAIL : broadcastType}
                disabled={emailBroadcast || broadcastMutation.isPending}
                onChange={(e) => setBroadcastType(e.target.value)}
                options={[
                  { value: NotificationType.IN_APP, label: 'Standard Alert' },
                  { value: NotificationType.SYSTEM, label: 'System / Operational Notice' },
                  ...(emailBroadcast ? [{ value: NotificationType.EMAIL, label: 'Account email' }] : []),
                ]}
              />
            </FormGrid>

            <Textarea
              id="broadcast-body-input"
              label="Message Body *"
              rows={4}
              required
              disabled={broadcastMutation.isPending}
              value={broadcastBody}
              onChange={(e) => setBroadcastBody(e.target.value)}
              placeholder="Compose the announcement details for all recipients..."
            />

            {emailBroadcast && (
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  required
                  checked={confirmEmail}
                  disabled={broadcastMutation.isPending}
                  onChange={(event) => setConfirmEmail(event.target.checked)}
                />
                Send a separate email to every active user account.
              </label>
            )}
            {broadcastMutation.error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">{broadcastMutation.error.message}</p>
            )}
            <FormActions>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={broadcastMutation.isPending}
                onClick={() => setIsBroadcastModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={broadcastMutation.isPending || !broadcastBody.trim() || (emailBroadcast && !confirmEmail)}
              >
                {broadcastMutation.isPending ? 'Broadcasting...' : 'Broadcast Notification'}
              </Button>
            </FormActions>
          </Form>
        </Modal>
      )}
    </div>
  );
}

export default NotificationsPage;
export { NotificationsPage as Component };
