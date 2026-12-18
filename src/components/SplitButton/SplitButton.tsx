/**
 * SplitButton
 *
 * One primary action with a chevron segment beside it that opens a menu of
 * related actions ("Publish" / "Publish and notify", "Save" / "Save as…").
 * Maps to the Figma "Split Button" component set (Button page):
 *
 *   Variant → variant  (primary | secondary | outline | destructive)
 *   Size    → size     (sm | md | lg)
 *   State   → CSS: hover fills the segment under the pointer, the menu segment
 *             stays filled while the menu is open, disabled dims the whole pill.
 *
 * The main segment is a normal button: pass `onClick` and any button props.
 * The menu is whatever you put in `menu`: MenuItem children, optionally with
 * MenuDivider. Choosing an item closes the menu.
 */

import React from 'react';
import { IconChevronDown } from '../../icons/outline/chevron-down';
import { iconStrokeWidth } from '../../lib/iconStrokeWidth';
import { Menu } from '../Menu';
import styles from './SplitButton.module.css';

export type SplitButtonVariant = 'primary' | 'secondary' | 'outline' | 'destructive';
export type SplitButtonSize = 'sm' | 'md' | 'lg';
export type SplitButtonPlacement = 'bottom-start' | 'bottom-end';

export interface SplitButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Visual style. Defaults to "primary". */
  variant?: SplitButtonVariant;
  /** Size. Defaults to "md". */
  size?: SplitButtonSize;
  /** Icon rendered left of the label. */
  leftIcon?: React.ReactNode;
  /** The main action's label. */
  children: React.ReactNode;
  /** The menu's contents: MenuItem children (and MenuDivider). */
  menu: React.ReactNode;
  /** Accessible name of the chevron button. Defaults to "More options". */
  menuLabel?: string;
  /** Which edge of the button the menu lines up with. Defaults to "bottom-end". */
  menuPlacement?: SplitButtonPlacement;
  /** Controlled open state of the menu. */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
}

const MENU_EXIT_MS = 180;
const ICON_SIZE: Record<SplitButtonSize, number> = { sm: 16, md: 18, lg: 20 };

export const SplitButton = React.forwardRef<HTMLButtonElement, SplitButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      children,
      menu,
      menuLabel = 'More options',
      menuPlacement = 'bottom-end',
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      disabled,
      className,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const [openState, setOpenState] = React.useState(defaultOpen);
    const controlled = openProp !== undefined;
    const open = controlled ? openProp : openState;
    const setOpen = React.useCallback(
      (next: boolean) => {
        if (!controlled) setOpenState(next);
        onOpenChange?.(next);
      },
      [controlled, onOpenChange]
    );

    // Kept mounted a beat past `open` so the exit animation can play: the same
    // arrangement Popover, Select and Combobox use for their panels.
    const [mounted, setMounted] = React.useState(open);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const panelRef = React.useRef<HTMLDivElement>(null);
    const menuButtonRef = React.useRef<HTMLButtonElement>(null);
    const focusFirst = React.useRef(false);
    const menuId = React.useId();

    React.useEffect(() => {
      if (open) setMounted(true);
    }, [open]);

    // onAnimationEnd alone never fires when animations are off or the tab is
    // hidden, which would leave an invisible, focusable panel over the page.
    React.useEffect(() => {
      if (open || !mounted) return;
      const timer = setTimeout(() => setMounted(false), MENU_EXIT_MS + 60);
      return () => clearTimeout(timer);
    }, [open, mounted]);

    // Dismiss on an outside press or Escape; Escape hands focus back.
    React.useEffect(() => {
      if (!open) return;
      const onDown = (e: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
          menuButtonRef.current?.focus();
        }
      };
      document.addEventListener('mousedown', onDown);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('mousedown', onDown);
        document.removeEventListener('keydown', onKey);
      };
    }, [open, setOpen]);

    // Opened from the keyboard: land on the first item.
    React.useEffect(() => {
      if (open && mounted && focusFirst.current) {
        focusFirst.current = false;
        panelRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
      }
    }, [open, mounted]);

    const items = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []
      );

    const onMenuButtonKeyDown = (e: React.KeyboardEvent) => {
      if (e.key !== 'ArrowDown') return;
      e.preventDefault();
      if (open) {
        items()[0]?.focus();
      } else {
        focusFirst.current = true;
        setOpen(true);
      }
    };

    const onPanelKeyDown = (e: React.KeyboardEvent) => {
      // MenuItem runs its own onSelect on Enter and Space; this runs after it
      // (the event bubbles up), so the menu closes the same way a click does.
      if (e.key === 'Enter' || e.key === ' ') {
        const hit = (e.target as HTMLElement).closest('[role="menuitem"]');
        if (hit && hit.getAttribute('aria-disabled') !== 'true') {
          setOpen(false);
          menuButtonRef.current?.focus();
        }
        return;
      }
      // Tab leaves the menu; let focus move on from the chevron.
      if (e.key === 'Tab') {
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const list = items();
      if (!list.length) return;
      const at = list.indexOf(document.activeElement as HTMLElement);
      const next = e.key === 'ArrowDown' ? (at + 1) % list.length : (at <= 0 ? list.length - 1 : at - 1);
      list[next].focus();
    };

    // A click that lands on an enabled item chooses it and closes the menu.
    const onPanelClick = (e: React.MouseEvent) => {
      const hit = (e.target as HTMLElement).closest('[role="menuitem"]');
      if (hit && hit.getAttribute('aria-disabled') !== 'true') {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    return (
      <div
        ref={rootRef}
        className={[
          styles.root,
          styles[`root--${variant}`],
          styles[`root--${size}`],
          leftIcon ? styles['root--hasIcon'] : '',
          open ? styles['root--open'] : '',
          disabled ? styles['root--disabled'] : '',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className={styles.pill}>
          <button ref={ref} type={type} disabled={disabled} className={styles.main} {...rest}>
            {leftIcon && (
              <span className={styles.icon} aria-hidden="true">
                {leftIcon}
              </span>
            )}
            <span className={styles.label}>{children}</span>
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            disabled={disabled}
            className={styles.toggle}
            aria-label={menuLabel}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={mounted ? menuId : undefined}
            onClick={() => setOpen(!open)}
            onKeyDown={onMenuButtonKeyDown}
          >
            <IconChevronDown
              size={ICON_SIZE[size]}
              strokeWidth={iconStrokeWidth(ICON_SIZE[size])}
              className={styles.chevron}
              aria-hidden="true"
            />
          </button>
        </div>

        {mounted && (
          <div
            ref={panelRef}
            id={menuId}
            className={[
              styles.panel,
              styles[`panel--${menuPlacement}`],
              open ? styles['panel--entering'] : styles['panel--exiting'],
            ].join(' ')}
            onClick={onPanelClick}
            onKeyDown={onPanelKeyDown}
            // animationend bubbles, so only the panel's own end unmounts it.
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget && !open) setMounted(false);
            }}
          >
            <Menu aria-label={menuLabel}>{menu}</Menu>
          </div>
        )}
      </div>
    );
  }
);

SplitButton.displayName = 'SplitButton';

export default SplitButton;
