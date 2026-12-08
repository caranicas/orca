import { Network } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'

export function ActivityMapToggleButton({
  open,
  toggle,
  triggerId,
  leafId
}: {
  open: boolean
  toggle: () => void
  triggerId?: string
  leafId?: string
}) {
  const t = useTranslate()
  const label = t('components.native-chat.activityMap.title', 'Activity map')
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="pane-title"
          size="icon-xs"
          aria-label={label}
          aria-pressed={open}
          id={triggerId}
          data-terminal-activity-map-trigger={leafId}
          onClick={(event) => {
            event.stopPropagation()
            toggle()
          }}
        >
          <Network className="size-3" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={4}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
