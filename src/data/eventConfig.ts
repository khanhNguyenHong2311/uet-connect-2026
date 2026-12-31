export interface EventConfig {
  name: string
  date: string | null
  venue: string | null
  registrationUrl: string | null
  keyVisual: string | null
  organizerLogo: string | null
  organizerLogoAlt: string
}

export const eventConfig: EventConfig = {
  name: 'UET Connect',
  date: null,
  venue: null,
  registrationUrl: null,
  keyVisual: null,
  organizerLogo: null,
  organizerLogoAlt: 'Logo đơn vị tổ chức UET Connect',
}
