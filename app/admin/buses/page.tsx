'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Bus as BusIcon, Plus, Loader2, CheckCircle, XCircle } from 'lucide-react';
import type { Bus } from '@/types';

interface BusOwner {
  id: number;
  name: string;
  service_name?: string;
  email: string;
}

export default function AdminBusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [pendingBuses, setPendingBuses] = useState<Bus[]>([]);
  const [busOwners, setBusOwners] = useState<BusOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBusForm, setShowBusForm] = useState(false);
  const [showOwnerForm, setShowOwnerForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Bus form state
  const [busForm, setBusForm] = useState({
    user_id: '',
    bus_number_plate: '',
    phone_number: '',
    model: '',
    total_seats: '12',
    layout_type: '2x2' as '1x2' | '2x2' | '1x3' | '2x3',
    last_row_seats: '4',
  });

  // Owner form state
  const [ownerForm, setOwnerForm] = useState({
    name: '',
    service_name: '',
    email: '',
    phone_number: '',
    bank_name: '',
    bank_branch: '',
    bank_account_name: '',
    bank_account_number: '',
    password: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [busesRes, pendingRes, ownersRes] = await Promise.all([
        adminApi.getAllBuses(),
        adminApi.getPendingBuses(),
        adminApi.getAllBusOwners(),
      ]);
      setBuses(busesRes.data);
      setPendingBuses(pendingRes.data);
      setBusOwners(ownersRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterBus = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      await adminApi.registerBus({
        user_id: parseInt(busForm.user_id),
        bus_number_plate: busForm.bus_number_plate,
        phone_number: busForm.phone_number,
        model: busForm.model,
        total_seats: parseInt(busForm.total_seats),
        layout_type: busForm.layout_type,
        last_row_seats: parseInt(busForm.last_row_seats),
      });

      setMessage({ type: 'success', text: 'Bus registered successfully!' });
      setBusForm({
        user_id: '',
        bus_number_plate: '',
        phone_number: '',
        model: '',
        total_seats: '12',
        layout_type: '2x2',
        last_row_seats: '4',
      });
      setShowBusForm(false);
      loadData();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to register bus',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      await adminApi.registerBusOwner(ownerForm);

      setMessage({ type: 'success', text: 'Bus owner registered successfully!' });
      setOwnerForm({
        name: '',
        service_name: '',
        email: '',
        phone_number: '',
        bank_name: '',
        bank_branch: '',
        bank_account_name: '',
        bank_account_number: '',
        password: '',
      });
      setShowOwnerForm(false);
      loadData();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to register bus owner',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveBus = async (busId: number) => {
    setSubmitting(true);
    setMessage(null);

    try {
      await adminApi.approveBus(busId);
      setMessage({ type: 'success', text: 'Bus approved and activated successfully.' });
      loadData();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to approve bus',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectBus = async (busId: number) => {
    setSubmitting(true);
    setMessage(null);

    try {
      await adminApi.rejectBus(busId);
      setMessage({ type: 'success', text: 'Bus rejected successfully.' });
      loadData();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to reject bus',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Bus Management</h1>
          <p className="text-sm text-muted">Register buses and bus owners</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowOwnerForm(!showOwnerForm)}
            className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Register Owner
          </button>
          <button
            onClick={() => setShowBusForm(!showBusForm)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Register Bus
          </button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-lg flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5" />
          ) : (
            <XCircle className="h-5 w-5" />
          )}
          {message.text}
        </div>
      )}

      {/* Register Bus Owner Form */}
      {showOwnerForm && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground">Register New Bus Owner</h3>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleRegisterOwner} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Owner Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.name}
                    onChange={(e) => setOwnerForm({ ...ownerForm, name: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="John Silva"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Transport Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.service_name}
                    onChange={(e) => setOwnerForm({ ...ownerForm, service_name: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Silva Transport Services"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerForm.email}
                    onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="owner@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={ownerForm.phone_number}
                    onChange={(e) => setOwnerForm({ ...ownerForm, phone_number: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0771234567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={ownerForm.password}
                    onChange={(e) => setOwnerForm({ ...ownerForm, password: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Minimum 8 characters"
                    minLength={8}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.bank_name}
                    onChange={(e) => setOwnerForm({ ...ownerForm, bank_name: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Commercial Bank"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Bank Branch *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.bank_branch}
                    onChange={(e) => setOwnerForm({ ...ownerForm, bank_branch: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Kandy Branch"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Account Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.bank_account_name}
                    onChange={(e) => setOwnerForm({ ...ownerForm, bank_account_name: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Silva Transport (Pvt) Ltd"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Account Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={ownerForm.bank_account_number}
                    onChange={(e) => setOwnerForm({ ...ownerForm, bank_account_number: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="1234567890"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowOwnerForm(false)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Register Owner
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Pending Buses */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">Pending Bus Approvals ({pendingBuses.length})</h3>
        </CardHeader>
        <CardBody>
          {pendingBuses.length === 0 ? (
            <p className="text-sm text-muted">No pending buses to review.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Bus No.</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Model</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Owner</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Seats</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Last Row</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingBuses.map((bus) => (
                    <tr key={bus.id} className="border-b border-border hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <BusIcon className="h-4 w-4 text-primary" />
                          <span className="font-mono text-sm">{bus.bus_number_plate}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm">{bus.model}</td>
                      <td className="py-3 px-4 text-sm">
                        {(bus as any).bus_owner?.service_name || (bus as any).bus_owner?.name || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-sm">{bus.total_seats}</td>
                      <td className="py-3 px-4 text-sm">{bus.last_row_seats ?? 4}</td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApproveBus(bus.id)}
                            disabled={submitting}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-xs"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleRejectBus(bus.id)}
                            disabled={submitting}
                            className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-xs"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Register Bus Form */}
      {showBusForm && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-foreground">Register New Bus</h3>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleRegisterBus} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Bus Owner *
                  </label>
                  <select
                    required
                    value={busForm.user_id}
                    onChange={(e) => setBusForm({ ...busForm, user_id: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Select Bus Owner</option>
                    {busOwners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.service_name || owner.name} ({owner.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Bus Number Plate *
                  </label>
                  <input
                    type="text"
                    required
                    value={busForm.bus_number_plate}
                    onChange={(e) => setBusForm({ ...busForm, bus_number_plate: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="WP ND-4589"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Model *
                  </label>
                  <input
                    type="text"
                    required
                    value={busForm.model}
                    onChange={(e) => setBusForm({ ...busForm, model: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Yutong Luxury A/C"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Transport Contact Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={busForm.phone_number}
                    onChange={(e) => setBusForm({ ...busForm, phone_number: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0771234567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Total Seats *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={busForm.total_seats}
                    onChange={(e) => setBusForm({ ...busForm, total_seats: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Layout Type *
                  </label>
                  <select
                    required
                    value={busForm.layout_type}
                    onChange={(e) => setBusForm({ ...busForm, layout_type: e.target.value as '1x2' | '2x2' | '1x3' | '2x3' })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="1x2">1x2</option>
                    <option value="2x2">2x2</option>
                    <option value="1x3">1x3</option>
                    <option value="2x3">2x3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Last Row Seats *
                  </label>
                  <select
                    required
                    value={busForm.last_row_seats}
                    onChange={(e) => setBusForm({ ...busForm, last_row_seats: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {Array.from({ length: 8 }, (_, index) => index + 1).map((value) => (
                      <option key={value} value={String(value)}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowBusForm(false)}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Register Bus
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Buses List */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-foreground">All Buses ({buses.length})</h3>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Bus No.</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Model</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Owner</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Contact</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Seats</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Last Row</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Layout</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Approval</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {buses.map((bus) => (
                  <tr key={bus.id} className="border-b border-border hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <BusIcon className="h-4 w-4 text-primary" />
                        <span className="font-mono text-sm">{bus.bus_number_plate}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{bus.model}</td>
                    <td className="py-3 px-4 text-sm">
                      {(bus as any).bus_owner?.service_name || (bus as any).bus_owner?.name || 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-sm">{bus.phone_number || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm">{bus.total_seats}</td>
                    <td className="py-3 px-4 text-sm">{bus.last_row_seats ?? 4}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs">
                        {bus.layout_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          bus.approval_status === 'approved'
                            ? 'bg-green-100 text-green-700'
                            : bus.approval_status === 'rejected'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {bus.approval_status || 'pending'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          bus.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {bus.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
