'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  Calendar,
  Clock,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Edit,
  Phone,
  Mail,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface Appointment {
  id: string;
  time: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  type: string;
  applicationId: string;
  status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
  date: string;
  officeName: string;
}

interface ApiAppointment {
  id: string;
  user_name: string;
  user_phone: string;
  user_email: string;
  appointment_time: string;
  purpose: string;
  type: string;
  status: string;
  appointment_date: string;
  application_id: string;
}

export default function ManageAppointmentsPage() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('today');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);

        // Determine what date range to fetch based on filter
        let apiUrl = '/api/staff/appointments';
        if (filterDate === 'today') {
          const today = new Date().toISOString().split('T')[0];
          apiUrl += `?date=${today}`;
        } else if (filterDate === 'tomorrow') {
          const tomorrow = new Date(
            new Date().setDate(new Date().getDate() + 1)
          )
            .toISOString()
            .split('T')[0];
          apiUrl += `?date=${tomorrow}`;
        } else if (filterDate === 'week') {
          // For "This Week", we'll fetch all and filter client-side
          // You could enhance the API to support date ranges
          apiUrl += '?all=true';
        } else if (filterDate === 'all') {
          // Fetch all appointments
          apiUrl += '?all=true';
        } else {
          // Default to today if no filter set
          const today = new Date().toISOString().split('T')[0];
          apiUrl += `?date=${today}`;
        }

        const response = await fetch(apiUrl);

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Unauthorized - Please login again');
          }
          throw new Error('Failed to fetch appointments');
        }

        const data = await response.json();
        if (data.success) {
          setAppointments(
            data.appointments.map((apt: ApiAppointment) => ({
              id: apt.id,
              time: formatTime(apt.appointment_time),
              firstName: apt.user_name || 'Unknown',
              lastName: '',
              phone: apt.user_phone || 'N/A',
              email: apt.user_email || 'N/A',
              type: apt.purpose || apt.type || 'General',
              applicationId: apt.application_id || `APP-${apt.id.slice(-6)}`,
              status: convertStatus(apt.status),
              date: new Date(apt.appointment_date).toISOString().split('T')[0],
              officeName: 'Main Office',
            }))
          );
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [toast, filterDate]);

  const convertStatus = (
    status: string
  ): 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled' => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'Confirmed';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Pending';
    }
  };

  const handleStatusUpdate = async (
    appointmentId: string,
    newStatus: string
  ) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/staff/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus.toLowerCase() }),
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired - Please login again');
        }
        throw new Error('Failed to update status');
      }

      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? { ...apt, status: convertStatus(newStatus) }
            : apt
        )
      );

      toast({
        title: 'Status Updated',
        description: `Appointment marked as ${newStatus}`,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to update status';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleSendReminder = async (appointment: Appointment) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/staff/appointments/${appointment.id}/reminder`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired - Please login again');
        }
        throw new Error('Failed to send reminder');
      }

      toast({
        title: 'Reminder Sent',
        description: `SMS and email reminder sent to ${appointment.firstName}`,
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to send reminder';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleReschedule = (appointmentId: string) => {
    const appointment = appointments.find((apt) => apt.id === appointmentId);
    if (appointment) {
      setSelectedAppointment(appointment);
      setNewDate(appointment.date);
      setNewTime(appointment.time);
      setShowRescheduleDialog(true);
    }
  };

  const handleRescheduleSubmit = async () => {
    if (!selectedAppointment || !newDate || !newTime) {
      toast({
        title: 'Error',
        description: 'Please select both date and time',
        variant: 'destructive',
      });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(
        `/api/staff/appointments/${selectedAppointment.id}/reschedule`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            date: newDate,
            time: newTime.replace(' ', '').replace('AM', '').replace('PM', ''),
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired - Please login again');
        }
        throw new Error('Failed to reschedule');
      }

      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === selectedAppointment.id
            ? {
                ...apt,
                date: newDate,
                time: newTime,
              }
            : apt
        )
      );

      toast({
        title: 'Appointment Rescheduled',
        description: `Appointment rescheduled to ${newDate} at ${newTime}`,
      });

      setShowRescheduleDialog(false);
      setSelectedAppointment(null);
      setNewDate('');
      setNewTime('');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to reschedule appointment';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.applicationId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === 'all' ||
      apt.status.toLowerCase() === filterStatus.toLowerCase();

    // For date filtering, we rely on the API to provide the right data
    // since we're now fetching different datasets based on filterDate
    // The client-side filtering here is mainly for search and status
    const matchesDate =
      filterDate === 'all'
        ? true
        : filterDate === 'week'
          ? (() => {
              // For "This Week", filter to show this week's appointments
              const today = new Date();
              const startOfWeek = new Date(
                today.setDate(today.getDate() - today.getDay())
              );
              const endOfWeek = new Date(
                today.setDate(today.getDate() - today.getDay() + 6)
              );
              const aptDate = new Date(apt.date);
              return aptDate >= startOfWeek && aptDate <= endOfWeek;
            })()
          : true; // For today/tomorrow, API already filtered

    return matchesSearch && matchesStatus && matchesDate;
  });

  function formatTime(timeString: string | null | undefined): string {
    if (!timeString) {
      return 'No time set';
    }

    try {
      const [hours, minutes] = timeString.split(':');
      const hourNum = parseInt(hours, 10);
      const period = hourNum >= 12 ? 'PM' : 'AM';
      const displayHour =
        hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
      return `${displayHour}:${(minutes || '00').padStart(2, '0')} ${period}`;
    } catch (error) {
      console.error('Error formatting time:', error, 'Input:', timeString);
      return 'Invalid time';
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p>Loading appointments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center text-zim-red">
          <p>Error loading appointments: {error}</p>
          <Button
            className="mt-4 bg-zim-green hover:bg-zim-green/90 text-white"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-zim-green rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-zim-black">
                  Manage Appointments
                </h1>
                <p className="text-gray-600">
                  Schedule and track biometric appointments
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Filters */}
        <Card className="mb-8 shadow-card">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name or application ID..."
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
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                </SelectContent>
              </Select>

              <Button className="bg-zim-green hover:bg-zim-green/90 text-white">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Appointments List */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-zim-black">
              <span className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Appointments ({filteredAppointments.length})
              </span>
              <Button
                size="sm"
                className="bg-zim-black hover:bg-zim-black/90 text-white"
              >
                Book New Appointment
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <div key={appointment.id} className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-zim-green/10 rounded-lg flex items-center justify-center">
                            <Clock className="w-6 h-6 text-zim-green" />
                          </div>
                          <p className="text-sm font-medium text-zim-black mt-2">
                            {appointment.time}
                          </p>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-zim-black">
                            {appointment.firstName}
                          </h3>
                          <p className="text-gray-600">
                            {appointment.type} at {appointment.officeName}
                          </p>
                          <p className="text-sm text-gray-500">
                            Application: {appointment.applicationId}
                          </p>
                          <div className="flex items-center space-x-4 mt-2">
                            <span className="flex items-center text-sm text-gray-600">
                              <Phone className="w-4 h-4 mr-1" />
                              {appointment.phone}
                            </span>
                            <span className="flex items-center text-sm text-gray-600">
                              <Mail className="w-4 h-4 mr-1" />
                              {appointment.email}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge
                          className={
                            appointment.status === 'Confirmed'
                              ? 'bg-zim-green text-white'
                              : appointment.status === 'Completed'
                                ? 'bg-zim-black text-white'
                                : appointment.status === 'Pending'
                                  ? 'bg-zim-yellow text-zim-black'
                                  : 'bg-zim-red text-white'
                          }
                        >
                          {appointment.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t">
                      <div className="flex space-x-2">
                        {appointment.status === 'Confirmed' && (
                          <Button
                            size="sm"
                            className="bg-zim-green hover:bg-zim-green/90 text-white"
                            onClick={() =>
                              handleStatusUpdate(appointment.id, 'Completed')
                            }
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Mark Complete
                          </Button>
                        )}
                        {appointment.status === 'Pending' && (
                          <Button
                            size="sm"
                            className="bg-zim-green hover:bg-zim-green/90 text-white"
                            onClick={() =>
                              handleStatusUpdate(appointment.id, 'Confirmed')
                            }
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Confirm
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-transparent"
                          onClick={() => handleSendReminder(appointment)}
                        >
                          Send Reminder
                        </Button>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-transparent"
                          onClick={() => handleReschedule(appointment.id)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Reschedule
                        </Button>
                        {appointment.status !== 'Completed' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-zim-red text-zim-red hover:bg-zim-red hover:text-white bg-transparent"
                            onClick={() =>
                              handleStatusUpdate(appointment.id, 'Cancelled')
                            }
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No appointments found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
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
                  {selectedAppointment.firstName}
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
                <Label htmlFor="newDate">New Date</Label>
                <Input
                  id="newDate"
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <Label htmlFor="newTime">New Time</Label>
                <Select value={newTime} onValueChange={setNewTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="08:00 AM">08:00 AM</SelectItem>
                    <SelectItem value="08:30 AM">08:30 AM</SelectItem>
                    <SelectItem value="09:00 AM">09:00 AM</SelectItem>
                    <SelectItem value="09:30 AM">09:30 AM</SelectItem>
                    <SelectItem value="10:00 AM">10:00 AM</SelectItem>
                    <SelectItem value="10:30 AM">10:30 AM</SelectItem>
                    <SelectItem value="11:00 AM">11:00 AM</SelectItem>
                    <SelectItem value="11:30 AM">11:30 AM</SelectItem>
                    <SelectItem value="02:00 PM">02:00 PM</SelectItem>
                    <SelectItem value="02:30 PM">02:30 PM</SelectItem>
                    <SelectItem value="03:00 PM">03:00 PM</SelectItem>
                    <SelectItem value="03:30 PM">03:30 PM</SelectItem>
                    <SelectItem value="04:00 PM">04:00 PM</SelectItem>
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
