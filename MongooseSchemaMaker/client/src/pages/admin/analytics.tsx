import { useQuery } from '@tanstack/react-query';
import { type Event, type Registration, type Feedback } from '@shared/schema';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, Users, Star, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { format, subDays, eachDayOfInterval } from 'date-fns';

export default function AdminAnalyticsPage() {
  const [selectedEventId, setSelectedEventId] = useState<string>('all');

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ['/api/admin/events'],
  });

  const { data: allRegistrations = [] } = useQuery<Array<Registration & { event: Event }>>({
    queryKey: ['/api/admin/analytics/registrations'],
  });

  const { data: allFeedback = [] } = useQuery<Feedback[]>({
    queryKey: ['/api/admin/analytics/feedback'],
  });

  // Filter data by selected event
  const filteredRegistrations = selectedEventId === 'all'
    ? allRegistrations
    : allRegistrations.filter(r => r.event._id === selectedEventId);

  const filteredFeedback = selectedEventId === 'all'
    ? allFeedback
    : allFeedback.filter(f => f.event === selectedEventId);

  // Calculate registrations over time
  const last30Days = eachDayOfInterval({
    start: subDays(new Date(), 29),
    end: new Date(),
  });

  const registrationsByDay = last30Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const count = filteredRegistrations.filter(r => {
      const regDate = format(new Date(r.createdAt), 'yyyy-MM-dd');
      return regDate === dayStr;
    }).length;

    return {
      date: format(day, 'MMM dd'),
      registrations: count,
    };
  });

  // Calculate attendance rate
  const totalRegistrations = filteredRegistrations.length;
  const checkedIn = filteredRegistrations.filter(r => r.status === 'checked-in').length;
  const attendanceRate = totalRegistrations > 0 ? (checkedIn / totalRegistrations) * 100 : 0;

  const attendanceData = [
    { name: 'Checked In', value: checkedIn, color: 'hsl(var(--chart-1))' },
    { name: 'Registered Only', value: totalRegistrations - checkedIn, color: 'hsl(var(--chart-2))' },
  ];

  // Calculate average feedback score
  const avgRating = filteredFeedback.length > 0
    ? filteredFeedback.reduce((sum, f) => sum + f.rating, 0) / filteredFeedback.length
    : 0;

  // Calculate registrations by event
  const eventStats = events.map(event => {
    const regs = allRegistrations.filter(r => r.event._id === event._id);
    return {
      name: event.title.length > 20 ? event.title.substring(0, 20) + '...' : event.title,
      registrations: regs.length,
      checkedIn: regs.filter(r => r.status === 'checked-in').length,
    };
  }).filter(s => s.registrations > 0).slice(0, 10);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold mb-2">Analytics Dashboard</h1>
        <p className="text-muted-foreground">Track event performance and attendee engagement</p>
      </div>

      <div className="mb-6">
        <Select value={selectedEventId} onValueChange={setSelectedEventId}>
          <SelectTrigger className="w-full md:w-64" data-testid="select-event-filter">
            <SelectValue placeholder="Filter by event" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Events</SelectItem>
            {events.map(event => (
              <SelectItem key={event._id} value={event._id}>
                {event.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card data-testid="card-total-registrations">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalRegistrations}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {selectedEventId === 'all' ? 'Across all events' : 'For selected event'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-checked-in">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Checked In</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{checkedIn}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {attendanceRate.toFixed(1)}% attendance rate
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-rating">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgRating.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              From {filteredFeedback.length} reviews
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-events">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {events.filter(e => e.isPublished).length} published
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Registrations Over Time</CardTitle>
            <CardDescription>Daily registrations for the last 30 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={registrationsByDay}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="date"
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="registrations"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  dot={{ fill: 'hsl(var(--chart-1))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Attendance Rate</CardTitle>
            <CardDescription>Check-in status breakdown</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {totalRegistrations === 0 ? (
              <p className="text-muted-foreground py-12">No registration data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {selectedEventId === 'all' && eventStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Event Performance</CardTitle>
            <CardDescription>Registrations and attendance by event</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={eventStats}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="name"
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <YAxis
                  className="text-xs"
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                  }}
                />
                <Legend />
                <Bar dataKey="registrations" fill="hsl(var(--chart-1))" name="Registrations" />
                <Bar dataKey="checkedIn" fill="hsl(var(--chart-2))" name="Checked In" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
