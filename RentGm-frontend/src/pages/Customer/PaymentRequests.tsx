import { useEffect, useState } from 'react';
import { useDemoSession } from '../../data/demoSession';
import {
  fetchPaymentRequests,
  startPaymentCheckout,
  type PaymentRequest,
} from '../../services/paymentRequestsApi';
import './PaymentRequests.css';

const formatGmd = (amount: number) =>
  new Intl.NumberFormat('en-GM', {
    style: 'currency',
    currency: 'GMD',
    maximumFractionDigits: 0,
  }).format(amount);

const statusLabel = (status: PaymentRequest['status']) => {
  if (status === 'PAID') return 'Paid';
  if (status === 'CHECKOUT_STARTED') return 'Awaiting payment';
  return 'Payment requested';
};

const PaymentRequests = () => {
  const session = useDemoSession();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let isRefreshing = false;
    const refreshRequests = async (initial = false) => {
      if (isRefreshing) return;
      isRefreshing = true;
      try {
        const paymentRequests = await fetchPaymentRequests();
        if (active) {
          setRequests(paymentRequests);
          setError('');
        }
      } catch (loadError: unknown) {
        if (active) {
          setError(loadError instanceof Error
            ? loadError.message
            : 'Could not load payment requests.');
        }
      } finally {
        isRefreshing = false;
        if (active && initial) setIsLoading(false);
      }
    };

    void refreshRequests(true);
    const refreshInterval = window.setInterval(() => {
      void refreshRequests();
    }, 5000);
    const refreshOnFocus = () => {
      void refreshRequests();
    };
    window.addEventListener('focus', refreshOnFocus);

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      window.removeEventListener('focus', refreshOnFocus);
    };
  }, []);

  const handlePay = async (request: PaymentRequest) => {
    setLoadingId(request.id);
    setError('');
    try {
      const paymentLink = await startPaymentCheckout(request.id);
      window.location.assign(paymentLink);
    } catch (checkoutError: unknown) {
      setError(checkoutError instanceof Error
        ? checkoutError.message
        : 'Could not start checkout. Please try again.');
      setLoadingId(null);
    }
  };

  const isProvider = session?.role === 'provider';

  return (
    <main className="customer-page payment-requests-page">
      <header className="customer-page-header">
        <div>
          <h1>Payments</h1>
          <p>
            {isProvider
              ? 'Track payment requests you have sent to renters.'
              : 'Review payment requests from providers before paying.'}
          </p>
        </div>
      </header>

      <p className="payment-safety-note">
        Only pay an amount and purpose you have agreed with the provider. RentGM will confirm payment
        after Modem Pay verifies it.
      </p>

      {error && <p className="payment-error" role="alert">{error}</p>}
      {isLoading ? (
        <p role="status">Loading payment requests...</p>
      ) : requests.length === 0 ? (
        <div className="payment-empty">
          <h2>No payment requests yet</h2>
          <p>
            {isProvider
              ? 'After agreeing on the move-in amount with a renter, create a request from your conversation.'
              : 'Payment requests sent by providers will appear here.'}
          </p>
        </div>
      ) : (
        <div className="payment-request-list">
          {requests.map((request) => (
            <article className="payment-request-card" key={request.id}>
              <div className="payment-request-card__top">
                <div>
                  <p className="payment-request-card__eyebrow">{request.property.title}</p>
                  <h2>{request.purpose}</h2>
                </div>
                <span className={`payment-status payment-status--${request.status.toLowerCase()}`}>
                  {statusLabel(request.status)}
                </span>
              </div>
              <p className="payment-request-card__amount">{formatGmd(request.amountGmd)}</p>
              <p className="payment-request-card__people">
                {isProvider ? `Renter: ${request.customer.fullName}` : `Provider: ${request.provider.fullName}`}
              </p>
              <p className="payment-request-card__date">
                Requested {new Date(request.createdAt).toLocaleDateString('en-GM')}
                {request.paidAt ? ` · Paid ${new Date(request.paidAt).toLocaleDateString('en-GM')}` : ''}
              </p>
              {request.status === 'PAID' && request.transactionReference && (
                <p className="payment-request-card__receipt">
                  Receipt reference: <strong>{request.transactionReference}</strong>
                  {request.paymentMethod ? ` · ${request.paymentMethod}` : ''}
                </p>
              )}
              {!isProvider && (
                <button
                  type="button"
                  className="customer-primary-btn"
                  onClick={() => void handlePay(request)}
                  disabled={request.status === 'PAID' || loadingId === request.id}
                >
                  {request.status === 'PAID'
                    ? 'Payment complete'
                    : loadingId === request.id
                      ? 'Opening checkout...'
                      : `Pay ${formatGmd(request.amountGmd)}`}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default PaymentRequests;
