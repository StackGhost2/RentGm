import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Receipt, ShieldCheck, UserRound } from 'lucide-react';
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
        <ShieldCheck size={20} aria-hidden="true" />
        <span>
          Only pay an amount and purpose you have agreed with the {isProvider ? 'renter' : 'provider'}. RentGM will confirm payment
          after Modem Pay verifies it.
        </span>
      </p>

      {error && <p className="payment-error" role="alert">{error}</p>}
      {isLoading ? (
        <div className="payment-request-list" role="status" aria-label="Loading payment requests">
          {[0, 1].map((index) => <div key={index} className="payment-request-card payment-request-card--skeleton ui-skeleton" />)}
        </div>
      ) : requests.length === 0 ? (
        <div className="payment-empty">
          <span className="payment-empty__icon"><Receipt size={24} aria-hidden="true" /></span>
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
            <article className={`payment-request-card payment-request-card--${request.status.toLowerCase()}`} key={request.id}>
              <span className="payment-request-card__icon" aria-hidden="true">
                {request.status === 'PAID' ? <CheckCircle2 size={22} /> : <Receipt size={22} />}
              </span>

              <div className="payment-request-card__info">
                <p className="payment-request-card__eyebrow">{request.property.title}</p>
                <h2>{request.purpose}</h2>
                <ul className="payment-request-card__meta">
                  <li className="payment-request-card__people">
                    <UserRound size={15} aria-hidden="true" />
                    {isProvider ? `Renter: ${request.customer.fullName}` : `Provider: ${request.provider.fullName}`}
                  </li>
                  <li className="payment-request-card__date">
                    <CalendarDays size={15} aria-hidden="true" />
                    Requested {new Date(request.createdAt).toLocaleDateString('en-GM')}
                    {request.paidAt ? ` · Paid ${new Date(request.paidAt).toLocaleDateString('en-GM')}` : ''}
                  </li>
                </ul>
                {request.status === 'PAID' && request.transactionReference && (
                  <p className="payment-request-card__receipt">
                    Receipt reference: <strong>{request.transactionReference}</strong>
                    {request.paymentMethod ? ` · ${request.paymentMethod}` : ''}
                  </p>
                )}
              </div>

              <div className="payment-request-card__side">
                <span className={`payment-status payment-status--${request.status.toLowerCase()}`}>
                  {statusLabel(request.status)}
                </span>
                <p className="payment-request-card__amount">{formatGmd(request.amountGmd)}</p>
                {!isProvider && request.status !== 'PAID' && (
                  <button
                    type="button"
                    className="ui-btn ui-btn--primary payment-pay-btn"
                    onClick={() => void handlePay(request)}
                    disabled={loadingId === request.id}
                  >
                    {loadingId === request.id
                      ? 'Opening checkout...'
                      : `Pay ${formatGmd(request.amountGmd)}`}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
};

export default PaymentRequests;
