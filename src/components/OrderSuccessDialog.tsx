import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId?: string;
  onViewOrders: () => void;
  onViewThisOrder: () => void;
  onContinueShopping: () => void;
  onClose: () => void;
};

const OrderSuccessDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  orderId,
  onViewOrders,
  onViewThisOrder,
  onContinueShopping,
  onClose,
}) => {
  return (
    <Dialog
  open={open}
  onOpenChange={(value) => {
    if (!value) {
      onClose();
    } else {
      onOpenChange(value);
    }
  }}
>
      <DialogContent
        className="w-[95vw] max-w-md text-center"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="w-14 h-14 rounded-full bg-sage/15 flex items-center justify-center">
            <CheckCircle2 className="text-sage" size={36} />
          </div>

          <h2 className="font-serif text-2xl font-semibold">
            Thank you for ordering!
          </h2>

          <p className="text-navy/70 text-sm">
            Your order has been placed successfully. We'll get in touch shortly
            with the next steps.
          </p>

          {orderId && (
            <div className="mt-2 rounded-md bg-cream/60 border border-sage/30 px-4 py-2 text-sm">
              <span className="text-navy/60">Order ID:</span>{" "}
              <span className="font-medium break-all">#{orderId.substring(orderId.length - 8)}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 w-full mt-4">
            <Link
              to="/orders"
              className="flex-1"
              onClick={onViewOrders}
            >
              <Button className="w-full bg-terracotta hover:bg-terracotta/90">
                View My Orders
              </Button>
            </Link>

            {orderId && (
              <Link
                to={`/orders/${orderId}`}
                className="flex-1"
                onClick={onViewThisOrder}
              >
                <Button variant="outline" className="w-full">
                  View This Order
                </Button>
              </Link>
            )}
          </div>

          <Link
            to="/products"
            className="text-sm text-terracotta hover:underline mt-2"
            onClick={onContinueShopping}
          >
            Continue Shopping
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderSuccessDialog;