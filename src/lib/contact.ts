/** Public links switch independently only after each address has been verified. */
export const general = process.env.PERSONAL_MAIL_READY === 'true'
  ? 'info@rovonnrussell.com' : 'rovonn@unboundstudiosai.com'
export const partnerships = process.env.PARTNERSHIPS_MAIL_READY === 'true'
  ? 'partnerships@rovonnrussell.com' : general
