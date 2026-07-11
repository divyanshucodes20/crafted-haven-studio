export const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "-");

type OrderLike = {
  status: string;
  paymentStatus?: string;
  createdAt?: string;
  updatedAt?: string;
};

export const orderMilestoneLabel = (order: OrderLike, compact = false) => {
  const paid = order.paymentStatus === "Completed";
  const date = fmtDate(order.updatedAt);
  if (order.status === "Delivered") {
    return compact ? `Delivered · ${date}` : `Delivered on ${date}`;
  }
  if (order.status === "Shipped") {
    return compact ? `Shipped · ${date}` : `Shipped on ${date}`;
  }
  if (paid) {
    return compact ? `Paid · ${date}` : `Payment completed on ${date}`;
  }
  return compact ? `Updated · ${date}` : `Updated on ${date}`;
};

export const orderTimelineEntries = (order: OrderLike) => {
  const entries: { label: string; date: string }[] = [];
  if (order.createdAt) {
    entries.push({ label: "Placed on", date: fmtDate(order.createdAt) });
  }
  if (order.paymentStatus === "Completed" && order.updatedAt) {
    entries.push({ label: "Payment completed on", date: fmtDate(order.updatedAt) });
  }
  if ((order.status === "Shipped" || order.status === "Delivered") && order.updatedAt) {
    entries.push({ label: "Shipped on", date: fmtDate(order.updatedAt) });
  }
  if (order.status === "Delivered" && order.updatedAt) {
    entries.push({ label: "Delivered on", date: fmtDate(order.updatedAt) });
  }
  return entries;
};
