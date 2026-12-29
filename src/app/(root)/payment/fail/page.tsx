import PaymentResultMessage from "@/components/payment/PaymentResultMessage";

type PageProps = {
  searchParams: Promise<{ orderId?: string | string[]; batchId?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PaymentFailPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <PaymentResultMessage
      tone="error"
      title="Payment failed"
      message="Something went wrong while processing your payment, so your pre-order was not confirmed. No amount was charged to your account — you can go back to the batch and try again."
      batchId={firstValue(params.batchId)}
    />
  );
}
