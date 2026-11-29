import { z } from 'zod'
import { readActivityMapProviderOptions } from '../agent-session/activity/activity-map-provider-options'
import { lazyZodSchema } from '../schema/lazy-zod-schema'

export const ActivityMapProviderOptionsParam = lazyZodSchema(() =>
  z
    .unknown()
    .optional()
    .transform((value) => (value === undefined ? undefined : readActivityMapProviderOptions(value)))
)
