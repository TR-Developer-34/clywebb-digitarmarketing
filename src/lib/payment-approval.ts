/** Read-only status acknowledgement; never authorizes or performs fulfilment. */
export function confirmedOrderStatus(order: { status: string } | null, isStaff: boolean): boolean {
  return isStaff && order?.status === 'paid';
}
