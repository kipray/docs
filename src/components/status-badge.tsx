const statusPage = 'https://status.kipray.com/'

type Service = { name: string; monitorId: number }

export function DocsStatusBadge() {
  return (
    <div className="mt-4 flex justify-center">
      <StatusBadge service={{ name: 'Docs', monitorId: 805234135 }} />
    </div>
  )
}

export function StatusBadge({ service }: { service?: Service }) {
  const badge = service ? `ur-${service.monitorId}` : 'status'
  const label = service ? `Kipray ${service.name} status` : 'Kipray status'

  return (
    <a
      href={statusPage}
      title={label}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center rounded-md text-sm text-fd-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring"
    >
      <img
        src={`${statusPage}badge/${badge}.svg`}
        alt={label}
        width="148"
        height="20"
        className="h-5 w-auto"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </a>
  )
}
