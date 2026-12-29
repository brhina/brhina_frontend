import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ChevronDown,
  Calendar,
  Sparkles,
  Mail,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export interface PublicContactDropdownProps {
  className?: string;
  align?: 'left' | 'right';
}

export function PublicContactDropdown({
  className = '',
  align = 'right',
}: PublicContactDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const location = useLocation();
  const isConsultationActive = location.pathname.startsWith('/consultations');
  const isLeadsActive = location.pathname.startsWith('/leads');
  const isContactActive = location.pathname.startsWith('/contact');
  const isAnyActive = isConsultationActive || isLeadsActive || isContactActive;

  const handleMouseEnter = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setIsHovered(false);
      setIsOpen(false);
    }, 150);
  }, []);

  const handleClose = useCallback(() => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(false);
    setIsHovered(false);
  }, []);

  const handleToggleClick = () => {
    setIsOpen((prev) => !prev);
  };

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        handleClose();
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, [handleClose]);

  const showDropdown = isOpen || isHovered;

  const items = [
    {
      to: '/consultations',
      title: 'Book Consultation & Training',
      icon: Calendar,
      isActive: isConsultationActive,
    },
    {
      to: '/leads',
      title: 'Project Scoping & Leads',
      icon: Sparkles,
      isActive: isLeadsActive,
    },
    {
      to: '/contact',
      title: 'Contact Us',
      icon: Mail,
      isActive: isContactActive,
    },
  ];

  return (
    <div
      ref={containerRef}
      className={cn('relative inline-block text-left group', className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleToggleClick}
        aria-expanded={showDropdown}
        aria-haspopup="true"
        aria-label="Contact and consultation options"
        className={cn(
          'hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] text-[13px] font-semibold text-white transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-carbon-950',
          isAnyActive
            ? 'bg-brand-600 hover:bg-brand-700 ring-2 ring-brand-400/50'
            : 'bg-carbon-950 hover:bg-carbon-900 dark:bg-brand-600 dark:hover:bg-brand-500',
        )}
      >
        <span>Contact</span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 transition-transform duration-200 shrink-0',
            isAnyActive ? 'text-white' : 'text-brand-500 dark:text-white',
            showDropdown ? 'rotate-180' : 'group-hover:rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown Menu with Hover Bridge */}
      <div
        className={cn(
          'absolute top-full pt-2 z-50 transition-all duration-200',
          align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left',
          showDropdown
            ? 'opacity-100 visible translate-y-0 pointer-events-auto'
            : 'opacity-0 invisible -translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:pointer-events-auto',
        )}
      >
        <div className="w-56 sm:w-64 rounded-xl border border-concrete-200 bg-white p-1.5 shadow-xl dark:border-carbon-800 dark:bg-carbon-900">
          <div className="space-y-0.5" role="menu">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={handleClose}
                  role="menuitem"
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                    item.isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold'
                      : 'text-carbon-950 hover:bg-concrete-100 dark:text-zinc-200 dark:hover:bg-carbon-800',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  <span>{item.title}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicContactDropdown;
