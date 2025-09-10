'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import {
  Loader2,
  Smartphone,
  CreditCard,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  applicationId: string;
  amount: number;
  applicationType: string;
}

export function PaymentModal({
  isOpen,
  onClose,
  onSuccess,
  applicationId,
  amount,
  applicationType,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState('ecocash');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    'idle' | 'processing' | 'success' | 'error'
  >('idle');
  const [paymentMessage, setPaymentMessage] = useState('');
  const { toast } = useToast();

  const handlePayment = async () => {
    if (
      !phoneNumber &&
      (paymentMethod === 'ecocash' || paymentMethod === 'innbucks')
    ) {
      toast({
        title: 'Phone Number Required',
        description:
          'Please enter your mobile number for mobile money payments.',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);
    setPaymentStatus('processing');

    try {
      const endpoint =
        paymentMethod === 'ecocash'
          ? '/api/payments/ecocash'
          : '/api/payments/innbucks';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicationId,
          amount,
          phoneNumber,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPaymentStatus('success');
        setPaymentMessage(data.message);
        toast({
          title: 'Payment Successful!',
          description: data.message,
        });

        // Close modal after 3 seconds and call success callback
        setTimeout(() => {
          onClose();
          if (onSuccess) {
            onSuccess();
          } else {
            window.location.reload(); // Fallback if no callback provided
          }
        }, 3000);
      } else {
        setPaymentStatus('error');
        setPaymentMessage(data.error);
        toast({
          title: 'Payment Failed',
          description: data.error,
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('error');
      setPaymentMessage('Payment processing failed. Please try again.');
      toast({
        title: 'Payment Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Format as Zimbabwe number
    if (digits.startsWith('263')) {
      return `+${digits}`;
    } else if (digits.startsWith('0')) {
      return `+263${digits.slice(1)}`;
    } else if (digits.length <= 9) {
      return `+263${digits}`;
    }
    return value;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-zim-green" />
            Payment - {applicationType}
          </DialogTitle>
        </DialogHeader>

        {paymentStatus === 'idle' && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-zim-green">
                ${amount.toFixed(2)} USD
              </div>
              <p className="text-sm text-gray-600">Application fee</p>
            </div>

            <div>
              <Label className="text-base font-medium">
                Choose Payment Method
              </Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="mt-3"
              >
                <Card className="cursor-pointer hover:bg-gray-50">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="ecocash" id="ecocash" />
                      <div className="flex-1">
                        <Label
                          htmlFor="ecocash"
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                            <Smartphone className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="font-medium">EcoCash</div>
                            <div className="text-sm text-gray-600">
                              Pay with your EcoCash wallet
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:bg-gray-50">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3">
                      <RadioGroupItem value="innbucks" id="innbucks" />
                      <div className="flex-1">
                        <Label
                          htmlFor="innbucks"
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                            <Smartphone className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="font-medium">InnBucks</div>
                            <div className="text-sm text-gray-600">
                              Pay with your InnBucks wallet
                            </div>
                          </div>
                        </Label>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </RadioGroup>
            </div>

            {(paymentMethod === 'ecocash' || paymentMethod === 'innbucks') && (
              <div>
                <Label htmlFor="phone">Mobile Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+263 77 123 4567"
                  value={phoneNumber}
                  onChange={(e) =>
                    setPhoneNumber(formatPhoneNumber(e.target.value))
                  }
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter your{' '}
                  {paymentMethod === 'ecocash' ? 'EcoCash' : 'InnBucks'}{' '}
                  registered number
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="flex-1 bg-zim-green hover:bg-zim-green/90"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay $${amount.toFixed(2)}`
                )}
              </Button>
            </div>
          </div>
        )}

        {paymentStatus === 'processing' && (
          <div className="text-center py-8">
            <Loader2 className="w-12 h-12 animate-spin text-zim-green mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Processing Payment...</h3>
            <p className="text-gray-600">
              Please check your phone for the payment request and enter your PIN
              to confirm.
            </p>
          </div>
        )}

        {paymentStatus === 'success' && (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2 text-green-600">
              Payment Successful!
            </h3>
            <p className="text-gray-600 mb-4">{paymentMessage}</p>
            <p className="text-sm text-gray-500">
              This window will close automatically...
            </p>
          </div>
        )}

        {paymentStatus === 'error' && (
          <div className="text-center py-8">
            <XCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2 text-red-600">
              Payment Failed
            </h3>
            <p className="text-gray-600 mb-4">{paymentMessage}</p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                className="flex-1 bg-transparent"
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  setPaymentStatus('idle');
                  setPaymentMessage('');
                }}
                className="flex-1 bg-zim-green hover:bg-zim-green/90"
              >
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
