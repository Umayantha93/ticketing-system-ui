'use client';

import { useEffect, useState } from 'react';
import { ownerApi } from '@/lib/api';
import type { Bus } from '@/types';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Bus as BusIcon, Loader2, Edit, Plus, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import Badge from '@/components/ui/Badge';

export default function OwnerBusesPage() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadBuses = () => {
    setLoading(true);
    ownerApi
      .getBuses()
      .then((res) => setBuses(res.data))
      .catch(() => toast.error('Failed to load buses'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBuses();
  }, []);

  const handleEdit = (bus: Bus) => {
    setEditingBus(bus);
    setShowEditModal(true);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const data = {
      bus_number_plate: formData.get('bus_number_plate') as string,
      phone_number: formData.get('phone_number') as string,
      model: formData.get('model') as string,
      total_seats: parseInt(formData.get('total_seats') as string),
      layout_type: formData.get('layout_type') as '1x2' | '2x2' | '1x3' | '2x3',
      last_row_seats: parseInt(formData.get('last_row_seats') as string),
    };

    try {
      await ownerApi.createBus(data);
      toast.success('Bus added successfully. It is pending admin approval.');
      setShowCreateModal(false);
      loadBuses();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add bus');
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingBus) return;

    const formData = new FormData(e.currentTarget);
    const data = {
      bus_number_plate: formData.get('bus_number_plate') as string,
      phone_number: formData.get('phone_number') as string,
      model: formData.get('model') as string,
      total_seats: parseInt(formData.get('total_seats') as string),
      layout_type: formData.get('layout_type') as '1x2' | '2x2' | '1x3' | '2x3',
      last_row_seats: parseInt(formData.get('last_row_seats') as string),
      status: formData.get('status') as 'active' | 'inactive',
    };

    try {
      await ownerApi.updateBus(editingBus.id, data);
      toast.success('Bus updated successfully. Changes pending admin approval.');
      setShowEditModal(false);
      loadBuses();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update bus');
    }
  };

  const getApprovalBadge = (status?: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending Approval</Badge>;
      case 'rejected':
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Buses</h1>
          <p className="text-sm text-muted mt-1">Manage your bus fleet</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4" />
          Add New Bus
        </Button>
      </div>

      {buses.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center">
            <BusIcon className="h-12 w-12 text-muted mx-auto mb-4" />
            <p className="text-muted">No buses registered yet.</p>
            <Button className="mt-4" onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4" />
              Register Your First Bus
            </Button>
          </CardBody>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {buses.map((bus) => (
            <Card key={bus.id}>
              <CardBody>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <BusIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground text-lg">{bus.model}</h3>
                      <p className="text-sm text-muted">{bus.bus_number_plate}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => handleEdit(bus)}>
                    <Edit className="h-3 w-3" />
                  </Button>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Total Seats</span>
                    <span className="font-medium">{bus.total_seats}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Layout</span>
                    <span className="font-medium">{bus.layout_type}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Last Row Seats</span>
                    <span className="font-medium">{bus.last_row_seats ?? 4}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Transport Contact</span>
                    <span className="font-medium">{bus.phone_number || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Status</span>
                    <Badge variant={bus.status === 'active' ? 'success' : 'default'}>
                      {bus.status}
                    </Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted">Approval</span>
                    {getApprovalBadge(bus.approval_status)}
                  </div>
                </div>

                {bus.approval_status === 'pending' && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-800">
                      This bus is awaiting admin approval. It won't be available for trips until approved.
                    </p>
                  </div>
                )}

                {bus.approval_status === 'rejected' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-red-800">
                      This bus was rejected by admin. Please contact support for details.
                    </p>
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && editingBus && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-foreground mb-4">Edit Bus Details</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Bus Number Plate
                </label>
                <input
                  type="text"
                  name="bus_number_plate"
                  defaultValue={editingBus.bus_number_plate}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  defaultValue={editingBus.model}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Transport Contact Number
                </label>
                <input
                  type="tel"
                  name="phone_number"
                  defaultValue={editingBus.phone_number || ''}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="0771234567"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Total Seats
                </label>
                <input
                  type="number"
                  name="total_seats"
                  defaultValue={editingBus.total_seats}
                  min="1"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Layout Type
                </label>
                <select
                  name="layout_type"
                  defaultValue={editingBus.layout_type}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                >
                  <option value="1x2">1x2</option>
                  <option value="2x2">2x2</option>
                  <option value="1x3">1x3</option>
                  <option value="2x3">2x3</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Last Row Seats
                </label>
                <select
                  name="last_row_seats"
                  defaultValue={String(editingBus.last_row_seats ?? 4)}
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                >
                  {Array.from({ length: 8 }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Status
                </label>
                <select
                  name="status"
                  defaultValue="inactive"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                >
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800">
                  <strong>Note:</strong> Changes to bus details will require admin approval before taking effect.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-foreground mb-4">Add New Bus</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Bus Number Plate
                </label>
                <input
                  type="text"
                  name="bus_number_plate"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="WP ND-4589"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="Yutong Luxury A/C"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Transport Contact Number
                </label>
                <input
                  type="tel"
                  name="phone_number"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  placeholder="0771234567"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Total Seats
                </label>
                <input
                  type="number"
                  name="total_seats"
                  min="1"
                  defaultValue="12"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Layout Type
                </label>
                <select
                  name="layout_type"
                  defaultValue="2x2"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                >
                  <option value="1x2">1x2</option>
                  <option value="2x2">2x2</option>
                  <option value="1x3">1x3</option>
                  <option value="2x3">2x3</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">
                  Last Row Seats
                </label>
                <select
                  name="last_row_seats"
                  defaultValue="4"
                  className="w-full px-3 py-2 border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  required
                >
                  {Array.from({ length: 8 }, (_, index) => index + 1).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800">
                  New buses are submitted as inactive and require admin approval before activation.
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  Add Bus
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
