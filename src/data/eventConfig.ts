export interface EventConfig {
  name: string
  date: string | null
  venue: string | null
  keyVisual: string | null
  organizerLogo: string | null
  organizerLogoAlt: string
}

export const eventConfig: EventConfig = {
  name: 'FIT × UET Connect',
  date: 'Chủ nhật, 17.01.2027  ·  08:00 – 22:00',
  venue: 'Sân E1, E2, E3 và trước G2, 144 Xuân Thủy, Hà Nội',
  keyVisual: null,
  organizerLogo: null,
  organizerLogoAlt: 'Logo đơn vị tổ chức UET Connect',
}
