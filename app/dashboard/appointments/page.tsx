'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Calendar, MapPin, Phone, Edit, Plus, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Appointment {
  id: string;
  office: string;
  address: string;
  phone: string;
  date: string;
  time: string;
  type: string;
  status: string;
  applicationId: string;
}

export default function AppointmentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showBookDialog, setShowBookDialog] = useState(false);
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // New appointment form data
  const [newAppointment, setNewAppointment] = useState({
    office: '',
    date: '',
    time: '',
    type: 'biometric',
  });

  // Reschedule form data
  const [rescheduleData, setRescheduleData] = useState({
    date: '',
    time: '',
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);

  const fetchAppointments = useCallback(async () => {
    try {
      const response = await fetch('/api/appointments');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch appointments');
      }

      if (result.success) {
        interface ApiAppointment {
          id: string;
          appointmentDate: string;
          appointmentTime: string;
          type: string;
          status: string;
          office: {
            name: string;
            address: string;
            phone: string;
          };
        }

        const transformedAppointments = result.appointments.map(
          (apt: ApiAppointment) => ({
            id: apt.id,
            office: apt.office.name,
            address: apt.office.address,
            phone: apt.office.phone,
            date: new Date(apt.appointmentDate).toISOString().split('T')[0],
            time: apt.appointmentTime,
            type:
              apt.type === 'biometric'
                ? 'Biometric Collection'
                : apt.type === 'collection'
                  ? 'ID Collection'
                  : 'Document Verification',
            status:
              apt.status === 'confirmed'
                ? 'Confirmed'
                : apt.status === 'completed'
                  ? 'Completed'
                  : apt.status === 'cancelled'
                    ? 'Cancelled'
                    : 'Pending',
            applicationId: `APP-${apt.id.slice(-6)}`,
          })
        );
        setAppointments(transformedAppointments);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast({
        title: 'Error',
        description: 'Failed to load appointments',
        variant: 'destructive',
      });
    }
  }, [toast]);

  useEffect(() => {
    if (user) {
      fetchAppointments();
    }
  }, [user, fetchAppointments]);

  const handleBookAppointment = () => {
    if (
      !newAppointment.office ||
      !newAppointment.date ||
      !newAppointment.time
    ) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const appointment = {
      id: `APT${String(appointments.length + 1).padStart(3, '0')}`,
      office: newAppointment.office,
      address: 'Office address here',
      phone: '+263 4 123 4567',
      date: newAppointment.date,
      time: newAppointment.time,
      type:
        newAppointment.type === 'biometric'
          ? 'Biometric Collection'
          : 'ID Collection',
      status: 'Confirmed',
      applicationId: 'APP001',
    };

    setAppointments([...appointments, appointment]);
    setShowBookDialog(false);
    setNewAppointment({ office: '', date: '', time: '', type: 'biometric' });

    toast({
      title: 'Appointment Booked',
      description: `Your appointment has been scheduled for ${newAppointment.date} at ${newAppointment.time}`,
    });
  };

  const handleReschedule = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleData({ date: appointment.date, time: appointment.time });
    setShowRescheduleDialog(true);
  };

  const handleRescheduleSubmit = () => {
    if (!rescheduleData.date || !rescheduleData.time) {
      toast({
        title: 'Error',
        description: 'Please select both date and time',
        variant: 'destructive',
      });
      return;
    }

    const updatedAppointments = appointments.map((apt) =>
      apt.id === selectedAppointment.id
        ? { ...apt, date: rescheduleData.date, time: rescheduleData.time }
        : apt
    );

    setAppointments(updatedAppointments);
    setShowRescheduleDialog(false);
    setSelectedAppointment(null);
    setRescheduleData({ date: '', time: '' });

    toast({
      title: 'Appointment Rescheduled',
      description: `Your appointment has been rescheduled to ${rescheduleData.date} at ${rescheduleData.time}`,
    });
  };

  const handleCancelAppointment = (appointmentId: string) => {
    const updatedAppointments = appointments.map((apt) =>
      apt.id === appointmentId ? { ...apt, status: 'Cancelled' } : apt
    );
    setAppointments(updatedAppointments);

    toast({
      title: 'Appointment Cancelled',
      description: 'Your appointment has been cancelled successfully',
    });
  };

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.office.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === 'all' || apt.status.toLowerCase() === filterStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zim-black">My Appointments</h1>
          <p className="text-gray-600">
            Manage your biometric and ID collection appointments
          </p>
        </div>
        <Dialog open={showBookDialog} onOpenChange={setShowBookDialog}>
          <DialogTrigger asChild>
            <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Book New Appointment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="office">Select Office</Label>
                <Select
                  value={newAppointment.office}
                  onValueChange={(value) =>
                    setNewAppointment({ ...newAppointment, office: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose registrar office" />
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
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="type">Appointment Type</Label>
                <Select
                  value={newAppointment.type}
                  onValueChange={(value) =>
                    setNewAppointment({ ...newAppointment, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select appointment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="biometric">
                      Biometric Collection
                    </SelectItem>
                    <SelectItem value="collection">ID Collection</SelectItem>
                    <SelectItem value="verification">
                      Document Verification
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="date">Preferred Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      date: e.target.value,
                    })
                  }
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label htmlFor="time">Preferred Time</Label>
                <Select
                  value={newAppointment.time}
                  onValueChange={(value) =>
                    setNewAppointment({ ...newAppointment, time: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="08:00">08:00 AM</SelectItem>
                    <SelectItem value="08:30">08:30 AM</SelectItem>
                    <SelectItem value="09:00">09:00 AM</SelectItem>
                    <SelectItem value="09:30">09:30 AM</SelectItem>
                    <SelectItem value="10:00">10:00 AM</SelectItem>
                    <SelectItem value="10:30">10:30 AM</SelectItem>
                    <SelectItem value="11:00">11:00 AM</SelectItem>
                    <SelectItem value="11:30">11:30 AM</SelectItem>
                    <SelectItem value="14:00">02:00 PM</SelectItem>
                    <SelectItem value="14:30">02:30 PM</SelectItem>
                    <SelectItem value="15:00">03:00 PM</SelectItem>
                    <SelectItem value="15:30">03:30 PM</SelectItem>
                    <SelectItem value="16:00">04:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-2">
                <Button
                  className="flex-1 bg-zim-green hover:bg-zim-green/90 text-white"
                  onClick={handleBookAppointment}
                >
                  Book Appointment
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowBookDialog(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="shadow-card">
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search appointments..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" className="bg-transparent">
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length > 0 ? (
          filteredAppointments.map((appointment) => (
            <Card key={appointment.id} className="shadow-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-zim-green/10 rounded-lg flex items-center justify-center">
                      <Calendar className="w-8 h-8 text-zim-green" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-zim-black">
                        {appointment.office}
                      </h3>
                      <p className="text-gray-600">{appointment.type}</p>
                      <p className="text-sm text-gray-500">
                        Appointment ID: {appointment.id}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={
                      appointment.status === 'Confirmed'
                        ? 'bg-zim-green text-white'
                        : appointment.status === 'Completed'
                          ? 'bg-zim-black text-white'
                          : 'bg-zim-red text-white'
                    }
                  >
                    {appointment.status}
                  </Badge>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2 text-zim-green" />
                      <span>
                        {new Date(appointment.date).toLocaleDateString()} at{' '}
                        {appointment.time}
                      </span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2 text-zim-red" />
                      <span>{appointment.address}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="w-4 h-4 mr-2 text-zim-yellow" />
                      <span>{appointment.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-zim-black">
                      What to Bring:
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Application confirmation receipt</li>
                      <li>• Original documents</li>
                      <li>• Valid identification</li>
                      {appointment.type === 'ID Collection' && (
                        <li>• Payment receipt</li>
                      )}
                    </ul>
                  </div>
                </div>

                {appointment.status !== 'Completed' &&
                  appointment.status !== 'Cancelled' && (
                    <div className="flex space-x-2 pt-4 border-t">
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-transparent"
                        onClick={() => handleReschedule(appointment)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-zim-red text-zim-red hover:bg-zim-red hover:text-white bg-transparent"
                        onClick={() => handleCancelAppointment(appointment.id)}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="shadow-card">
            <CardContent className="p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Appointments Found
              </h3>
              <p className="text-gray-600 mb-6">
                You don&apos;t have any appointments scheduled yet.
              </p>
              <Button
                className="bg-zim-green hover:bg-zim-green/90 text-white"
                onClick={() => setShowBookDialog(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Book Your First Appointment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Reschedule Dialog */}
      <Dialog
        open={showRescheduleDialog}
        onOpenChange={setShowRescheduleDialog}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reschedule Appointment</DialogTitle>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="font-medium text-zim-black">
                  {selectedAppointment.office}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedAppointment.type}
                </p>
                <p className="text-sm text-gray-600">
                  Current: {selectedAppointment.date} at{' '}
                  {selectedAppointment.time}
                </p>
              </div>

              <div>
                <Label htmlFor="rescheduleDate">New Date</Label>
                <Input
                  id="rescheduleDate"
                  type="date"
                  value={rescheduleData.date}
                  onChange={(e) =>
                    setRescheduleData({
                      ...rescheduleData,
                      date: e.target.value,
                    })
                  }
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label htmlFor="rescheduleTime">New Time</Label>
                <Select
                  value={rescheduleData.time}
                  onValueChange={(value) =>
                    setRescheduleData({ ...rescheduleData, time: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="08:00">08:00 AM</SelectItem>
                    <SelectItem value="08:30">08:30 AM</SelectItem>
                    <SelectItem value="09:00">09:00 AM</SelectItem>
                    <SelectItem value="09:30">09:30 AM</SelectItem>
                    <SelectItem value="10:00">10:00 AM</SelectItem>
                    <SelectItem value="10:30">10:30 AM</SelectItem>
                    <SelectItem value="11:00">11:00 AM</SelectItem>
                    <SelectItem value="11:30">11:30 AM</SelectItem>
                    <SelectItem value="14:00">02:00 PM</SelectItem>
                    <SelectItem value="14:30">02:30 PM</SelectItem>
                    <SelectItem value="15:00">03:00 PM</SelectItem>
                    <SelectItem value="15:30">03:30 PM</SelectItem>
                    <SelectItem value="16:00">04:00 PM</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex space-x-2">
                <Button
                  className="flex-1 bg-zim-green hover:bg-zim-green/90 text-white"
                  onClick={handleRescheduleSubmit}
                >
                  Confirm Reschedule
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowRescheduleDialog(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
