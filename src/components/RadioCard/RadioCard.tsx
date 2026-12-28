/**
 * RadioCardGroup + RadioCard
 *
 * A choice between a few options that each need more than a label: an icon,
 * a line of detail and a price ("Express · 2 business days · $12"). Each card
 * is a native radio inside a <label>, so the whole card is the hit area and
 * the arrow keys move between cards the way a radio group should.
 *
 * The chosen card gets the accent border, a faint tint and the filled radio
 * (the same dot and spring as `Radio`). A `disabled` card stays visible but
 * faded with its reason as the description ("Unavailable nearby").
 */

import React from 'react';
import styles from './RadioCard.module.css';

interface GroupContext {
  name: string;
  value: string | undefined;
  disabled?: boolean;
  select: (value: string) => void;
}
const Ctx = React.createContext<GroupContext | null>(null);

export interface RadioCardGroupProps extends Omit<React.FieldsetHTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'> {
  /** Group heading, e.g. "Delivery method". */
  label?: React.ReactNode;
  /** Shared `name` of the radios. Default: a generated id. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Cards per row. Default 2. Drops to one column under 480px. */
  columns?: 1 | 2 | 3 | 4;
  disabled?: boolean;
  children: React.ReactNode;
}

export const RadioCardGroup = React.forwardRef<HTMLFieldSetElement, RadioCardGroupProps>(({
  label, name, value, defaultValue, onValueChange, columns = 2, disabled, className, children, style, ...rest
}, ref) => {
  const autoName = React.useId();
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const select = (v: string) => {
    if (value === undefined) setInternal(v);
    onValueChange?.(v);
  };
  return (
    <Ctx.Provider value={{ name: name ?? autoName, value: current, disabled, select }}>
      <fieldset
        ref={ref}
        className={[styles.group, className ?? ''].filter(Boolean).join(' ')}
        disabled={disabled}
        style={{ ['--cols' as string]: columns, ...style }}
        {...rest}
      >
        {label && <legend className={styles.legend}>{label}</legend>}
        <div className={styles.grid}>{children}</div>
      </fieldset>
    </Ctx.Provider>
  );
});
RadioCardGroup.displayName = 'RadioCardGroup';

export interface RadioCardProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'title' | 'value'> {
  value: string;
  title: React.ReactNode;
  /** Second line: timing, a reason it is unavailable. */
  description?: React.ReactNode;
  /** Bottom line, e.g. the price ("Free", "$12"). */
  meta?: React.ReactNode;
  /** 16–18px icon before the title. */
  icon?: React.ReactNode;
}

export const RadioCard = React.forwardRef<HTMLInputElement, RadioCardProps>(({
  value, title, description, meta, icon, disabled, className, id, onChange, ...rest
}, ref) => {
  const group = React.useContext(Ctx);
  const autoId = React.useId();
  const inputId = id ?? autoId;
  const checked = group ? group.value === value : rest.checked;
  const off = disabled || group?.disabled;
  return (
    <label
      htmlFor={inputId}
      className={[styles.card, checked ? styles['card--checked'] : '', off ? styles['card--disabled'] : '', className ?? ''].filter(Boolean).join(' ')}
    >
      <input
        ref={ref}
        id={inputId}
        type="radio"
        className={styles.input}
        name={group?.name ?? rest.name}
        value={value}
        checked={group ? checked : undefined}
        disabled={off}
        onChange={(e) => { group?.select(value); onChange?.(e); }}
        {...rest}
      />
      <span className={styles.head}>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        <span className={styles.title}>{title}</span>
        <span className={styles.circle} aria-hidden="true"><span className={styles.dot} /></span>
      </span>
      {description && <span className={styles.description}>{description}</span>}
      {meta && <span className={styles.meta}>{meta}</span>}
    </label>
  );
});
RadioCard.displayName = 'RadioCard';

export default RadioCardGroup;
