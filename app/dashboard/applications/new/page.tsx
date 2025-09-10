'use client';

import { useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { FileText, Upload, User, MapPin, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { PaymentModal } from '@/components/payment-modal';
import { EnhancedDocumentUpload } from '@/components/enhanced-document-upload';

const steps = [
  { id: 1, name: 'Application Type', icon: FileText },
  { id: 2, name: 'Personal Information', icon: User },
  { id: 3, name: 'Documents', icon: Upload },
  { id: 4, name: 'Office Selection', icon: MapPin },
  { id: 5, name: 'Review & Submit', icon: Calendar },
];

export default function ApplyPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    applicationType: '',
    firstName: '',
    middleName: '',
    lastName: '',
    maidenName: '',
    alias: '',
    gender: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: 'Zimbabwean',
    phoneNumber: '',
    email: '',
    currentAddress: '',
    permanentAddress: '',
    relativeFullName: '',
    relationship: '',
    relativeIdNumber: '',
    selectedOffice: '',
    documents: {
      birthCertificate: null as File | null,
      proofOfResidence: null as File | null,
      additionalDocs: null as File | null,
      lostIdCopy: null as File | null,
    },
  });
  const { toast } = useToast();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const progress = (currentStep / steps.length) * 100;

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFileChange = (
    field: keyof typeof formData.documents,
    file: File | null
  ) => {
    setFormData({
      ...formData,
      documents: {
        ...formData.documents,
        [field]: file,
      },
    });
  };

  const handleSubmit = async () => {
    // Validate required fields
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.gender ||
      !formData.dateOfBirth ||
      !formData.placeOfBirth ||
      !formData.phoneNumber ||
      !formData.email ||
      !formData.currentAddress
    ) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields before submitting.',
        variant: 'destructive',
      });
      return;
    }

    // Validate required documents
    if (
      !formData.documents.birthCertificate ||
      !formData.documents.proofOfResidence
    ) {
      toast({
        title: 'Missing Documents',
        description: 'Please upload all required documents before submitting.',
        variant: 'destructive',
      });
      return;
    }

    // Additional validation for replacement applications
    if (
      formData.applicationType === 'replacement' &&
      !formData.documents.lostIdCopy
    ) {
      toast({
        title: 'Missing Lost ID Copy',
        description:
          'For lost/damaged ID replacement, you must upload a photocopy of your lost ID.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare form data with files
      const formDataToSend = new FormData();
      formDataToSend.append('type', formData.applicationType);
      formDataToSend.append('firstName', formData.firstName);
      formDataToSend.append('middleName', formData.middleName);
      formDataToSend.append('lastName', formData.lastName);
      formDataToSend.append('maidenName', formData.maidenName);
      formDataToSend.append('alias', formData.alias);
      formDataToSend.append('gender', formData.gender);
      formDataToSend.append('dateOfBirth', formData.dateOfBirth);
      formDataToSend.append('placeOfBirth', formData.placeOfBirth);
      formDataToSend.append('nationality', formData.nationality);
      formDataToSend.append('phoneNumber', formData.phoneNumber);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('currentAddress', formData.currentAddress);
      formDataToSend.append('permanentAddress', formData.permanentAddress);
      formDataToSend.append('relativeFullName', formData.relativeFullName);
      formDataToSend.append('relationship', formData.relationship);
      formDataToSend.append('relativeIdNumber', formData.relativeIdNumber);
      formDataToSend.append('selectedOffice', formData.selectedOffice);

      if (formData.documents.birthCertificate) {
        formDataToSend.append(
          'birthCertificate',
          formData.documents.birthCertificate
        );
      }
      if (formData.documents.proofOfResidence) {
        formDataToSend.append(
          'proofOfResidence',
          formData.documents.proofOfResidence
        );
      }
      if (formData.documents.additionalDocs) {
        formDataToSend.append(
          'additionalDocs',
          formData.documents.additionalDocs
        );
      }
      if (formData.documents.lostIdCopy) {
        formDataToSend.append('lostIdCopy', formData.documents.lostIdCopy);
      }

      // Submit to API
      const response = await fetch('/api/applications', {
        method: 'POST',
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const result = await response.json();

      // Handle payment or free application
      if (formData.applicationType !== 'first-time') {
        setApplicationId(result.id);
        setShowPaymentModal(true);
      } else {
        toast({
          title: 'Application Submitted',
          description:
            'Your application has been submitted successfully. You will receive an email confirmation shortly.',
        });
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast({
        title: 'Submission Failed',
        description:
          error instanceof Error
            ? error.message
            : 'There was an error submitting your application.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">
                Select Application Type
              </h3>
              <RadioGroup
                value={formData.applicationType}
                onValueChange={(value) =>
                  setFormData({ ...formData, applicationType: value })
                }
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value="first-time" id="first-time" />
                    <div className="flex-1">
                      <Label htmlFor="first-time" className="font-medium">
                        First-Time ID Application
                      </Label>
                      <p className="text-sm text-gray-600">
                        For citizens aged 16+ applying for their first National
                        ID
                      </p>
                      <p className="text-sm font-medium text-zim-green">FREE</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value="renewal" id="renewal" />
                    <div className="flex-1">
                      <Label htmlFor="renewal" className="font-medium">
                        ID Renewal
                      </Label>
                      <p className="text-sm text-gray-600">
                        Renew your existing National ID
                      </p>
                      <p className="text-sm font-medium text-zim-yellow">
                        $10.00 USD
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                    <RadioGroupItem value="replacement" id="replacement" />
                    <div className="flex-1">
                      <Label htmlFor="replacement" className="font-medium">
                        Lost/Damaged ID Replacement
                      </Label>
                      <p className="text-sm text-gray-600">
                        Replace a lost, stolen, or damaged National ID
                      </p>
                      <p className="text-sm font-medium text-zim-red">
                        $10.00 USD
                      </p>
                    </div>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) =>
                    setFormData({ ...formData, firstName: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="middleName">Middle Name(s)</Label>
                <Input
                  id="middleName"
                  value={formData.middleName}
                  onChange={(e) =>
                    setFormData({ ...formData, middleName: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="lastName">Last Name/Surname *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData({ ...formData, lastName: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="maidenName">Maiden Name (if applicable)</Label>
                <Input
                  id="maidenName"
                  value={formData.maidenName}
                  onChange={(e) =>
                    setFormData({ ...formData, maidenName: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="alias">Alias/Nickname</Label>
                <Input
                  id="alias"
                  value={formData.alias}
                  onChange={(e) =>
                    setFormData({ ...formData, alias: e.target.value })
                  }
                />
              </div>

              <div>
                <Label htmlFor="gender">Gender *</Label>
                <Select
                  value={formData.gender}
                  onValueChange={(value) =>
                    setFormData({ ...formData, gender: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="placeOfBirth">Place of Birth *</Label>
                <Input
                  id="placeOfBirth"
                  value={formData.placeOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, placeOfBirth: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, phoneNumber: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="currentAddress">Current Address *</Label>
              <Textarea
                id="currentAddress"
                value={formData.currentAddress}
                onChange={(e) =>
                  setFormData({ ...formData, currentAddress: e.target.value })
                }
                required
              />
            </div>

            <div>
              <Label htmlFor="permanentAddress">Permanent Address</Label>
              <Textarea
                id="permanentAddress"
                value={formData.permanentAddress}
                onChange={(e) =>
                  setFormData({ ...formData, permanentAddress: e.target.value })
                }
              />
            </div>

            {formData.applicationType === 'first-time' && (
              <div className="border-t pt-6">
                <h4 className="font-medium mb-4">
                  Relative Information (First-time applicants only)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="relativeFullName">
                      Relative's Full Name *
                    </Label>
                    <Input
                      id="relativeFullName"
                      value={formData.relativeFullName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          relativeFullName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="relationship">Relationship *</Label>
                    <Select
                      value={formData.relationship}
                      onValueChange={(value) =>
                        setFormData({ ...formData, relationship: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="guardian">Guardian</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="relativeIdNumber">
                      Relative's ID Number *
                    </Label>
                    <Input
                      id="relativeIdNumber"
                      value={formData.relativeIdNumber}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          relativeIdNumber: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">Document Upload</h3>

            <div className="space-y-4">
              <EnhancedDocumentUpload
                documentType="birthCertificate"
                label="Birth Certificate"
                description="Upload a clear scan or photo of your birth certificate"
                required={true}
                onFileChange={(file, ocrData) =>
                  handleFileChange('birthCertificate', file)
                }
              />

              <EnhancedDocumentUpload
                documentType="proofOfResidence"
                label="Proof of Residence"
                description="Utility bill, lease agreement, or affidavit"
                required={true}
                onFileChange={(file, ocrData) =>
                  handleFileChange('proofOfResidence', file)
                }
              />

              {formData.applicationType === 'replacement' && (
                <EnhancedDocumentUpload
                  documentType="lostIdCopy"
                  label="Photocopy of Lost/Damaged ID"
                  description="Required for lost/damaged ID replacement applications"
                  required={true}
                  onFileChange={(file, ocrData) =>
                    handleFileChange('lostIdCopy', file)
                  }
                />
              )}

              {formData.applicationType !== 'first-time' &&
                formData.applicationType !== 'replacement' && (
                  <EnhancedDocumentUpload
                    documentType="additionalDocs"
                    label="Previous ID (if applicable)"
                    description="Copy of your previous National ID"
                    required={false}
                    onFileChange={(file, ocrData) =>
                      handleFileChange('additionalDocs', file)
                    }
                  />
                )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">
                Document Requirements:
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Files must be in PDF, JPG, or PNG format</li>
                <li>• Maximum file size: 5MB per document</li>
                <li>• Documents must be clear and legible</li>
                <li>• All text must be visible and readable</li>
                <li>
                  •{' '}
                  <strong>
                    OCR scanning will be performed automatically on all uploaded
                    documents
                  </strong>
                </li>
                <li>
                  •{' '}
                  <strong>
                    For lost ID replacement: Photocopy of lost ID is mandatory
                  </strong>
                </li>
              </ul>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2">
                OCR Document Processing:
              </h4>
              <p className="text-sm text-green-800 mb-2">
                All uploaded documents will be automatically processed using OCR
                (Optical Character Recognition) technology to:
              </p>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Extract and verify text content from documents</li>
                <li>• Validate document authenticity and completeness</li>
                <li>• Speed up application processing time</li>
                <li>• Reduce manual data entry errors</li>
              </ul>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">
              Select Registrar Office
            </h3>

            <div>
              <Label htmlFor="office">Preferred Registrar Office *</Label>
              <Select
                value={formData.selectedOffice}
                onValueChange={(value) =>
                  setFormData({ ...formData, selectedOffice: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your preferred office" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="harare-central">
                    Harare Central Registry
                  </SelectItem>
                  <SelectItem value="bulawayo-main">
                    Bulawayo Main Office
                  </SelectItem>
                  <SelectItem value="mutare-office">
                    Mutare Registry Office
                  </SelectItem>
                  <SelectItem value="gweru-branch">
                    Gweru Branch Office
                  </SelectItem>
                  <SelectItem value="masvingo-office">
                    Masvingo Registry
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formData.selectedOffice && (
              <Card className="border-zim-green/20">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">Harare Central Registry</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>
                      <strong>Address:</strong> 123 Main Street, Harare,
                      Zimbabwe
                    </p>
                    <p>
                      <strong>Phone:</strong> +263 4 123 4567
                    </p>
                    <p>
                      <strong>Hours:</strong> Monday - Friday: 8:00 AM - 4:30 PM
                    </p>
                    <p>
                      <strong>Services:</strong> All ID services, Biometric
                      collection
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 bg-transparent"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    View on Map
                  </Button>
                </CardContent>
              </Card>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-900 mb-2">
                Important Note:
              </h4>
              <p className="text-sm text-yellow-800">
                You will need to visit this office for biometric collection
                (fingerprints and photo) once your application is approved.
                Please choose an office that is convenient for you to visit.
              </p>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold mb-4">
              Review & Submit Application
            </h3>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Application Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Application Type:</span>
                    <span className="font-medium">
                      {formData.applicationType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Full Name:</span>
                    <span className="font-medium">
                      {formData.firstName} {formData.middleName}{' '}
                      {formData.lastName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date of Birth:</span>
                    <span className="font-medium">{formData.dateOfBirth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Selected Office:</span>
                    <span className="font-medium">
                      {formData.selectedOffice}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Documents Uploaded:</span>
                    <span className="font-medium">
                      {formData.documents.birthCertificate
                        ? 'Birth Certificate'
                        : 'Missing'}
                      ,{' '}
                      {formData.documents.proofOfResidence
                        ? 'Proof of Residence'
                        : 'Missing'}
                      {formData.applicationType === 'replacement' && (
                        <span>
                          ,{' '}
                          {formData.documents.lostIdCopy
                            ? 'Lost ID Copy'
                            : 'Missing Lost ID Copy'}
                        </span>
                      )}
                    </span>
                  </div>
                  {formData.applicationType !== 'first-time' && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Application Fee:</span>
                      <span className="font-medium text-zim-red">
                        $10.00 USD
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex items-center space-x-2">
                <Checkbox id="terms" required />
                <Label htmlFor="terms" className="text-sm">
                  I confirm that all information provided is accurate and I
                  agree to the{' '}
                  <a href="/terms" className="text-zim-green hover:underline">
                    Terms and Conditions
                  </a>
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox id="privacy" required />
                <Label htmlFor="privacy" className="text-sm">
                  I consent to the processing of my personal data as outlined in
                  the{' '}
                  <a href="/privacy" className="text-zim-green hover:underline">
                    Privacy Policy
                  </a>
                </Label>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zim-black mb-2">
            Apply for National ID
          </h1>
          <p className="text-gray-600">
            Complete your application in {steps.length} easy steps
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    currentStep >= step.id
                      ? 'bg-zim-green border-zim-green text-white'
                      : 'border-gray-300 text-gray-500'
                  }`}
                >
                  {<step.icon className="w-5 h-5" />}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-full h-1 mx-4 ${currentStep > step.id ? 'bg-zim-green' : 'bg-gray-300'}`}
                  />
                )}
              </div>
            ))}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              {(() => {
                const Icon = steps[currentStep - 1].icon;
                return <Icon className="w-5 h-5 mr-2 text-zim-green" />;
              })()}
              Step {currentStep}: {steps[currentStep - 1].name}
            </CardTitle>
          </CardHeader>
          <CardContent>{renderStepContent()}</CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            Previous
          </Button>

          {currentStep === steps.length ? (
            <Button
              onClick={handleSubmit}
              className="bg-zim-green hover:bg-zim-green/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="bg-zim-green hover:bg-zim-green/90"
            >
              Next
            </Button>
          )}
        </div>
      </div>
      {showPaymentModal && applicationId && (
        <PaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          applicationId={applicationId}
          amount={formData.applicationType === 'renewal' ? 10 : 10}
          applicationType={formData.applicationType}
        />
      )}
    </div>
  );
}
