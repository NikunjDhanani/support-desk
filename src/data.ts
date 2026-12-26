export type Status = 'open' | 'pending' | 'solved'
export type Priority = 'urgent' | 'high' | 'normal' | 'low'
export interface Ticket { id: number; subject: string; customer: string; status: Status; priority: Priority; hoursOld: number; message: string }

const subjects = ['Cannot sign in to my account', 'Invoice shows the wrong amount', 'Export to CSV is failing', 'Page loads slowly on mobile', 'Request to add a team member', 'Password reset email not arriving', 'Payment was taken twice', 'Dashboard chart is blank', 'How do I change my plan?', 'Search returns no results']
const customers = ['Acme Studio', 'Northwind Labs', 'Bluebird Co', 'Harbour Clinic', 'Maple Foods', 'Orbit Media', 'Stonegate Homes', 'Kite Travel']
const priorities: Priority[] = ['urgent', 'high', 'normal', 'normal', 'low']
const statuses: Status[] = ['open', 'open', 'pending', 'solved']

// Seeded generator: every visit shows the same sample data.
export function makeTickets(count: number): Ticket[] {
  let seed = 42
  const rand = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
  return Array.from({ length: count }, (_, i) => {
    const subject = subjects[rand(subjects.length)]
    const customer = customers[rand(customers.length)]
    return {
      id: 1000 + i, subject, customer, status: statuses[rand(statuses.length)],
      priority: priorities[rand(priorities.length)], hoursOld: Math.floor(i / 14) + rand(5),
      message: `Hello, this is ${customer}. ${subject.replace(/\?$/, '')}. Could you please help us with this?`,
    }
  })
}
