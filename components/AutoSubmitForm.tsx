'use client'

// GET filter form that reloads as soon as a choice changes; the button stays for keyboard and no-JS use.
export function AutoSubmitForm(props: React.ComponentProps<'form'>) {
  return (
    <form
      {...props}
      onChange={(e) => {
        const form = e.currentTarget
        if (form.checkValidity()) form.requestSubmit()
      }}
    />
  )
}
