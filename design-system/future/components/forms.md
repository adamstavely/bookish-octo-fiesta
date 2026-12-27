# Future build: 7.3 Forms

> **Not in the prototype.** This is the planned production spec that used to sit in `components/forms.md`. The classes, SCSS variables and markup below do not exist in the prototype code; don't copy them into it. The prototype rules are in `design-system/components/forms.md`. Developers rebuilding the product (D-014) can use this for intent, with the prototype file and the running code as the standard (D-007).

#### Field Pattern

```jsx
<div className="field">
  <label className="field__label" htmlFor="id">Label <span className="field__required">*</span></label>
  <input className="input" type="text" id="id" placeholder="Placeholder" />
  <span className="field__hint">Helper text</span>
</div>

{/* Error state */}
<div className="field field--error">
  <label className="field__label" htmlFor="id-err">Email</label>
  <input className="input input--error" type="email" id="id-err"
         aria-invalid="true" aria-describedby="id-err-msg" />
  <span className="field__error" id="id-err-msg" role="alert">
    Enter a valid email address
  </span>
</div>
```

#### Input Heights (aligned to buttons)
| Class | Height |
|-------|--------|
| `.input--sm` | 28px |
| `.input` | 36px |
| `.input--lg` | 42px |

#### Controls

```jsx
{/* Select */}
<div className="select-wrap">
  <select className="select">...</select>
</div>

{/* Checkbox */}
<label className="checkbox-wrap">
  <input type="checkbox" className="checkbox" />
  <span className="checkbox__label">Option label</span>
</label>

{/* Radio */}
<label className="radio-wrap">
  <input type="radio" className="radio" name="group" />
  <span className="radio__label">Option label</span>
</label>

{/* Switch */}
<label className="switch-wrap">
  <div className="switch">
    <input type="checkbox" />
    <div className="switch__track"></div>
    <div className="switch__thumb"></div>
  </div>
  <span className="switch__label">Enable notifications</span>
</label>
```

#### Validation Timing Rules

```jsx
{/* Correct: error shown after blur, cleared after correction */}
<div className={`field ${emailError ? 'field--error' : ''}`}>
  <label className="field__label" htmlFor="email">Email *</label>
  <input
    className="input"
    type="email"
    id="email"
    onBlur={validateEmail}
    onInput={clearEmailError}
    aria-invalid={emailError ? 'true' : undefined}
    aria-describedby="email-error"
  />
  {emailError && (
    <span className="field__error" id="email-error" role="alert">
      {emailError}
    </span>
  )}
</div>

{/* Form-level summary (appears on submit when 3+ errors) */}
{submitErrors.length >= 3 && (
  <div className="callout callout--danger" role="alert">
    <svg className="callout__icon" aria-hidden="true"><use href="#icon-alert-circle" /></svg>
    <div className="callout__body">
      <strong className="callout__title">{submitErrors.length} errors need your attention</strong>
      <ul style={{ margin: '6px 0 0', paddingLeft: 16, fontSize: 13 }}>
        {submitErrors.map((err) => (
          <li key={err.label}>{err.label}: {err.message}</li>
        ))}
      </ul>
    </div>
  </div>
)}
```
