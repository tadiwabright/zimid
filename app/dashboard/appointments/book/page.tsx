'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Calendar,
  MapPin,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  CheckCircle,
  ArrowLeft,
  Building,
  Shield,
  AlertCircle,
  Camera,
} from 'lucide-react';

interface Office {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  services: string[];
  capacity: number;
  currentLoad: number;
}

interface TimeSlot {
  time: string;
  available: boolean;
  capacity: number;
  booked: number;
}

const offices: Office[] = [
  {
    id: 'harare-central',
    name: 'Harare Central Registry',
    address: 'Corner First Street and Nelson Mandela Avenue, Harare CBD',
    phone: '+263 4 794 581',
    email: 'harare.central@zimeid.gov.zw',
    hours: '08:00 - 16:30 (Monday to Friday)',
    services: [
      'Biometric Collection',
      'ID Collection',
      'Document Verification',
      'Application Submission',
    ],
    capacity: 200,
    currentLoad: 85,
  },
  {
    id: 'bulawayo-main',
    name: 'Bulawayo Main Office',
    address: '23 Fife Street, Bulawayo City Center',
    phone: '+263 9 613 45',
    email: 'bulawayo.main@zimeid.gov.zw',
    hours: '08:00 - 16:30 (Monday to Friday)',
    services: [
      'Biometric Collection',
      'ID Collection',
      'Document Verification',
    ],
    capacity: 150,
    currentLoad: 65,
  },
  {
    id: 'mutare-office',
    name: 'Mutare Registry Office',
    address: '45 Third Street, Mutare',
    phone: '+263 20 640 23',
    email: 'mutare@zimeid.gov.zw',
    hours: '08:00 - 16:30 (Monday to Friday)',
    services: ['Biometric Collection', 'ID Collection'],
    capacity: 100,
    currentLoad: 40,
  },
  {
    id: 'gweru-branch',
    name: 'Gweru Branch Office',
    address: '12 Robert Mugabe Way, Gweru',
    phone: '+263 54 221 89',
    email: 'gweru@zimeid.gov.zw',
    hours: '08:00 - 16:30 (Monday to Friday)',
    services: ['Biometric Collection', 'ID Collection'],
    capacity: 80,
    currentLoad: 35,
  },
];

const appointmentTypes = [
  {
    id: 'biometric',
    name: 'Biometric Collection',
    description: 'Fingerprint and photograph capture for new eID applications',
    duration: '15 minutes',
    icon: <Camera className="h-5 w-5" />,
    requirements: [
      'Application reference number',
      'Original birth certificate',
      'Proof of citizenship',
    ],
  },
  {
    id: 'collection',
    name: 'eID Collection',
    description: 'Collect your completed eID card',
    duration: '10 minutes',
    icon: <Shield className="h-5 w-5" />,
    requirements: [
      'SMS notification',
      'Original receipt',
      'Valid identification',
    ],
  },
  {
    id: 'verification',
    name: 'Document Verification',
    description: 'Verify and submit supporting documents',
    duration: '20 minutes',
    icon: <FileText className="h-5 w-5" />,
    requirements: [
      'All original documents',
      'Application form',
      'Proof of address',
    ],
  },
];

const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const morningSlots = [
    '08:00',
    '08:30',
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
  ];
  const afternoonSlots = ['14:00', '14:30', '15:00', '15:30', '16:00'];

  [...morningSlots, ...afternoonSlots].forEach((time) => {
    slots.push({
      time,
      available: Math.random() > 0.3, // Simulate availability
      capacity: 10,
      booked: Math.floor(Math.random() * 8),
    });
  });

  return slots;
};

export default function BookAppointmentPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [selectedOffice, setSelectedOffice] = useState<Office | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Generate minimum date (tomorrow)
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateString = minDate.toISOString().split('T')[0];

  // Generate maximum date (30 days from today)
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const maxDateString = maxDate.toISOString().split('T')[0];

  const handleOfficeSelect = (office: Office) => {
    setSelectedOffice(office);
    setCurrentStep(2);
  };

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    setCurrentStep(3);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setTimeSlots(generateTimeSlots());
    setCurrentStep(4);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setCurrentStep(5);
  };

  const handleBooking = async () => {
    if (!selectedOffice || !selectedType || !selectedDate || !selectedTime) {
      toast.error('Please complete all required fields');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          officeId: selectedOffice.id,
          appointmentType: selectedType,
          appointmentDate: selectedDate,
          appointmentTime: selectedTime,
          notes: notes || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to book appointment');
      }

      toast.success('Appointment booked successfully!');
      router.push('/dashboard/appointments');
    } catch (error) {
      console.error('Booking error:', error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Failed to book appointment. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getLoadColor = (load: number) => {
    if (load < 50) return 'text-green-600 bg-green-100';
    if (load < 80) return 'text-amber-600 bg-amber-100';
    return 'text-red-600 bg-red-100';
  };

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zim-green mx-auto"></div>
          <p className="mt-2 text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="text-zim-green hover:bg-zim-green/10"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gradient-primary">
            Book Appointment
          </h1>
          <p className="text-gray-600 mt-1">
            Schedule your visit to complete eID services
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <Card className="card-modern shadow-elegant border-0">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {[
              {
                step: 1,
                label: 'Office',
                icon: <Building className="h-4 w-4" />,
              },
              {
                step: 2,
                label: 'Service',
                icon: <FileText className="h-4 w-4" />,
              },
              {
                step: 3,
                label: 'Date',
                icon: <Calendar className="h-4 w-4" />,
              },
              { step: 4, label: 'Time', icon: <Clock className="h-4 w-4" /> },
              {
                step: 5,
                label: 'Confirm',
                icon: <CheckCircle className="h-4 w-4" />,
              },
            ].map((item, index) => (
              <div key={item.step} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                    currentStep >= item.step
                      ? 'bg-zim-green border-zim-green text-white'
                      : 'border-gray-300 text-gray-400'
                  }`}
                >
                  {currentStep > item.step ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    item.icon
                  )}
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    currentStep >= item.step
                      ? 'text-zim-green'
                      : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
                {index < 4 && (
                  <div
                    className={`w-12 h-0.5 mx-4 ${
                      currentStep > item.step ? 'bg-zim-green' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 1: Office Selection */}
          {currentStep === 1 && (
            <Card className="card-modern shadow-elegant border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Building className="h-5 w-5 text-zim-green" />
                  <span>Select Office Location</span>
                </CardTitle>
                <CardDescription>
                  Choose the nearest registry office for your appointment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {offices.map((office) => (
                  <div
                    key={office.id}
                    className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:shadow-lg ${
                      selectedOffice?.id === office.id
                        ? 'border-zim-green bg-zim-green/5'
                        : 'border-gray-200 hover:border-zim-green/50'
                    }`}
                    onClick={() => handleOfficeSelect(office)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="font-semibold text-lg text-gray-900">
                            {office.name}
                          </h3>
                          <Badge
                            className={`px-2 py-1 text-xs ${getLoadColor(office.currentLoad)}`}
                          >
                            {office.currentLoad}% capacity
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2 text-zim-red" />
                            <span>{office.address}</span>
                          </div>
                          <div className="flex items-center">
                            <Phone className="h-4 w-4 mr-2 text-zim-green" />
                            <span>{office.phone}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-2 text-zim-yellow" />
                            <span>{office.hours}</span>
                          </div>
                        </div>
                        <div className="mt-3">
                          <p className="text-xs text-gray-500 mb-1">
                            Available Services:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {office.services.map((service) => (
                              <span
                                key={service}
                                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md"
                              >
                                {service}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="w-16 h-16 bg-zim-green/10 rounded-lg flex items-center justify-center">
                          <Building className="h-8 w-8 text-zim-green" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Step 2: Service Type Selection */}
          {currentStep === 2 && (
            <Card className="card-modern shadow-elegant border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-zim-green" />
                  <span>Select Service Type</span>
                </CardTitle>
                <CardDescription>
                  Choose the service you need for your appointment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {appointmentTypes.map((type) => (
                  <div
                    key={type.id}
                    className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:shadow-lg ${
                      selectedType === type.id
                        ? 'border-zim-green bg-zim-green/5'
                        : 'border-gray-200 hover:border-zim-green/50'
                    }`}
                    onClick={() => handleTypeSelect(type.id)}
                  >
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-zim-green/10 rounded-lg">
                        {type.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900 mb-2">
                          {type.name}
                        </h3>
                        <p className="text-gray-600 mb-3">{type.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            Duration: {type.duration}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-2">
                            Required documents:
                          </p>
                          <ul className="text-xs text-gray-600 space-y-1">
                            {type.requirements.map((req, index) => (
                              <li key={index} className="flex items-center">
                                <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Step 3: Date Selection */}
          {currentStep === 3 && (
            <Card className="card-modern shadow-elegant border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-zim-green" />
                  <span>Select Date</span>
                </CardTitle>
                <CardDescription>
                  Choose your preferred appointment date
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="date">Appointment Date</Label>
                    <Input
                      id="date"
                      type="date"
                      min={minDateString}
                      max={maxDateString}
                      value={selectedDate}
                      onChange={(e) => handleDateSelect(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <span className="font-medium text-amber-800">
                        Important Notice
                      </span>
                    </div>
                    <p className="text-sm text-amber-700">
                      Appointments can be booked up to 30 days in advance.
                      Please arrive 15 minutes early with all required
                      documents.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Time Selection */}
          {currentStep === 4 && (
            <Card className="card-modern shadow-elegant border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-zim-green" />
                  <span>Select Time</span>
                </CardTitle>
                <CardDescription>
                  Available time slots for {selectedDate}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Morning Slots
                    </h4>
                    <div className="grid grid-cols-4 gap-3">
                      {timeSlots
                        .filter((slot) => parseInt(slot.time) < 12)
                        .map((slot) => (
                          <Button
                            key={slot.time}
                            variant={
                              selectedTime === slot.time ? 'default' : 'outline'
                            }
                            className={`p-4 h-auto flex flex-col ${
                              !slot.available
                                ? 'opacity-50 cursor-not-allowed'
                                : selectedTime === slot.time
                                  ? 'bg-zim-green hover:bg-zim-green/90'
                                  : 'hover:border-zim-green hover:text-zim-green'
                            }`}
                            onClick={() =>
                              slot.available && handleTimeSelect(slot.time)
                            }
                            disabled={!slot.available}
                          >
                            <span className="font-medium">{slot.time}</span>
                            <span className="text-xs mt-1">
                              {slot.available
                                ? `${slot.capacity - slot.booked} slots`
                                : 'Full'}
                            </span>
                          </Button>
                        ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Afternoon Slots
                    </h4>
                    <div className="grid grid-cols-4 gap-3">
                      {timeSlots
                        .filter((slot) => parseInt(slot.time) >= 14)
                        .map((slot) => (
                          <Button
                            key={slot.time}
                            variant={
                              selectedTime === slot.time ? 'default' : 'outline'
                            }
                            className={`p-4 h-auto flex flex-col ${
                              !slot.available
                                ? 'opacity-50 cursor-not-allowed'
                                : selectedTime === slot.time
                                  ? 'bg-zim-green hover:bg-zim-green/90'
                                  : 'hover:border-zim-green hover:text-zim-green'
                            }`}
                            onClick={() =>
                              slot.available && handleTimeSelect(slot.time)
                            }
                            disabled={!slot.available}
                          >
                            <span className="font-medium">{slot.time}</span>
                            <span className="text-xs mt-1">
                              {slot.available
                                ? `${slot.capacity - slot.booked} slots`
                                : 'Full'}
                            </span>
                          </Button>
                        ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Confirmation */}
          {currentStep === 5 && (
            <Card className="card-modern shadow-elegant border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-zim-green" />
                  <span>Confirm Appointment</span>
                </CardTitle>
                <CardDescription>
                  Review your appointment details before booking
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedOffice && (
                  <div className="p-6 bg-gradient-to-r from-zim-green/5 to-zim-green/10 rounded-xl">
                    <h3 className="font-semibold text-lg text-gray-900 mb-4">
                      Appointment Summary
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Office
                        </p>
                        <p className="text-gray-900">{selectedOffice.name}</p>
                        <p className="text-sm text-gray-600">
                          {selectedOffice.address}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Service
                        </p>
                        <p className="text-gray-900">
                          {
                            appointmentTypes.find((t) => t.id === selectedType)
                              ?.name
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Date & Time
                        </p>
                        <p className="text-gray-900">
                          {new Date(selectedDate).toLocaleDateString('en-GB', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                        <p className="text-gray-900">{selectedTime}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Contact
                        </p>
                        <p className="text-sm text-gray-600">
                          {selectedOffice.phone}
                        </p>
                        <p className="text-sm text-gray-600">
                          {selectedOffice.email}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <Label htmlFor="notes">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Any special requirements or additional information..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1"
                    rows={3}
                  />
                </div>

                <div className="flex space-x-4">
                  <Button
                    onClick={() => setCurrentStep(4)}
                    variant="outline"
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleBooking}
                    disabled={loading}
                    className="flex-1 bg-zim-green hover:bg-zim-green/90 text-white"
                  >
                    {loading ? 'Booking...' : 'Confirm Appointment'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="card-modern shadow-elegant border-0 sticky top-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5 text-zim-green" />
                <span>Your Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-zim-green/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-zim-green" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {session?.user?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {session?.user?.email}
                    </p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800 text-xs">
                  Verified Citizen
                </Badge>
              </div>

              {currentStep > 1 && (
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">
                    Selection Summary
                  </h4>
                  {selectedOffice && (
                    <div className="text-sm">
                      <p className="font-medium text-gray-700">Office:</p>
                      <p className="text-gray-600">{selectedOffice.name}</p>
                    </div>
                  )}
                  {selectedType && (
                    <div className="text-sm">
                      <p className="font-medium text-gray-700">Service:</p>
                      <p className="text-gray-600">
                        {
                          appointmentTypes.find((t) => t.id === selectedType)
                            ?.name
                        }
                      </p>
                    </div>
                  )}
                  {selectedDate && (
                    <div className="text-sm">
                      <p className="font-medium text-gray-700">Date:</p>
                      <p className="text-gray-600">
                        {new Date(selectedDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {selectedTime && (
                    <div className="text-sm">
                      <p className="font-medium text-gray-700">Time:</p>
                      <p className="text-gray-600">{selectedTime}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Need Help?</h4>
                <p className="text-sm text-blue-800 mb-3">
                  Contact support if you have any questions about booking an
                  appointment.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-blue-700">
                    <Phone className="h-3 w-3 mr-2" />
                    <span>+263 4 794 581</span>
                  </div>
                  <div className="flex items-center text-sm text-blue-700">
                    <Mail className="h-3 w-3 mr-2" />
                    <span>support@zimeid.gov.zw</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
