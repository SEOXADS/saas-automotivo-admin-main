'use client';

import React, { useState, useEffect } from 'react';
import apiService from './apiService';
import { Tenant, User, Vehicle, Lead } from '../../types/api';

// Exemplo de componente usando o novo serviço de API
export default function ExampleUsage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar dados iniciais
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Carregar tenants
      const tenantsResponse = await apiService.getTenants();
      setTenants(tenantsResponse.data);

      // Carregar usuários (primeiro tenant)
      if (tenantsResponse.data.length > 0) {
        const usersResponse = await apiService.getTenantUsers(tenantsResponse.data[0].id);
        setUsers(usersResponse.data);
      }

      // Carregar veículos
      const vehiclesResponse = await apiService.getVehicles();
      setVehicles(vehiclesResponse.data);

      // Carregar leads
      const leadsResponse = await apiService.getLeads();
      setLeads(leadsResponse.data);

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  // Exemplo de criação de tenant
  const handleCreateTenant = async () => {
    try {
      const newTenant = await apiService.createTenant({
        name: 'Nova Loja',
        subdomain: 'novaloja',
        plan: 'premium',
        admin_name: 'Admin da Loja',
        admin_email: 'admin@novaloja.com',
        admin_password: 'senha123',
        admin_password_confirmation: 'senha123'
      });

      if (newTenant.status === 'success') {
        setTenants(prev => [...prev, newTenant.data]);
        alert('Tenant criado com sucesso!');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar tenant');
      console.error('Erro ao criar tenant:', err);
    }
  };

  // Exemplo de criação de usuário
  const handleCreateUser = async (tenantId: number) => {
    try {
      const newUser = await apiService.createUser({
        name: 'Novo Usuário',
        email: 'usuario@exemplo.com',
        password: 'senha123',
        password_confirmation: 'senha123',
        role: 'vendedor',
        tenant_id: tenantId
      });

      if (newUser.status === 'success') {
        setUsers(prev => [...prev, newUser.data]);
        alert('Usuário criado com sucesso!');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar usuário');
      console.error('Erro ao criar usuário:', err);
    }
  };

  // Exemplo de ativação/desativação de tenant
  const handleToggleTenantStatus = async (tenant: Tenant) => {
    try {
      if (tenant.is_active) {
        await apiService.deactivateTenant(tenant.id);
        setTenants(prev => prev.map(t =>
          t.id === tenant.id ? { ...t, is_active: false } : t
        ));
        alert('Tenant desativado com sucesso!');
      } else {
        await apiService.activateTenant(tenant.id);
        setTenants(prev => prev.map(t =>
          t.id === tenant.id ? { ...t, is_active: true } : t
        ));
        alert('Tenant ativado com sucesso!');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status do tenant');
      console.error('Erro ao alterar status do tenant:', err);
    }
  };

  // Exemplo de criação de veículo
  const handleCreateVehicle = async () => {
    try {
      const newVehicle = await apiService.createVehicle({
        title: 'Toyota Corolla 2023',
        description: 'Veículo em excelente estado',
        price: 55000,
        year: 2023,
        mileage: 12000,
        brand: 'Toyota',
        model: 'Corolla',
        fuel_type: 'Flex',
        transmission: 'Automático',
        color: 'Branco'
      });

      if (newVehicle.status === 'success') {
        setVehicles(prev => [...prev, newVehicle.data]);
        alert('Veículo criado com sucesso!');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao criar veículo');
      console.error('Erro ao criar veículo:', err);
    }
  };

  // Exemplo de atribuição de lead
  const handleAssignLead = async (leadId: number, userId: number) => {
    try {
      await apiService.assignLead(leadId, { assigned_to: userId });

      setLeads(prev => prev.map(lead =>
        lead.id === leadId ? { ...lead, assigned_to: userId } : lead
      ));

      alert('Lead atribuído com sucesso!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao atribuir lead');
      console.error('Erro ao atribuir lead:', err);
    }
  };

  // Exemplo de atualização de status de lead
  const handleUpdateLeadStatus = async (leadId: number, newStatus: string) => {
    try {
      await apiService.updateLeadStatus(leadId, { status: newStatus });

      setLeads(prev => prev.map(lead =>
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      ));

      alert('Status do lead atualizado com sucesso!');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar status do lead');
      console.error('Erro ao atualizar status do lead:', err);
    }
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Exemplo de Uso do Serviço de API</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Seção de Tenants */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Tenants (Lojas)</h2>
          <button
            onClick={handleCreateTenant}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Criar Nova Loja
          </button>
        </div>

        <div className="grid gap-4">
          {tenants.map(tenant => (
            <div key={tenant.id} className="border p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{tenant.name}</h3>
                  <p className="text-sm text-gray-600">Subdomínio: {tenant.subdomain}</p>
                  <p className="text-sm text-gray-600">Plano: {tenant.plan}</p>
                  <p className="text-sm text-gray-600">
                    Status: {tenant.is_active ? 'Ativo' : 'Inativo'}
                  </p>
                </div>
                <div className="space-x-2">
                  <button
                    onClick={() => handleToggleTenantStatus(tenant)}
                    className={`px-3 py-1 rounded text-sm ${
                      tenant.is_active
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    {tenant.is_active ? 'Desativar' : 'Ativar'}
                  </button>
                  <button
                    onClick={() => handleCreateUser(tenant.id)}
                    className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600"
                  >
                    Adicionar Usuário
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seção de Usuários */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Usuários</h2>
        <div className="grid gap-4">
          {users.map(user => (
            <div key={user.id} className="border p-4 rounded">
              <h3 className="font-semibold">{user.name}</h3>
              <p className="text-sm text-gray-600">Email: {user.email}</p>
              <p className="text-sm text-gray-600">Função: {user.role}</p>
              <p className="text-sm text-gray-600">
                Status: {user.is_active ? 'Ativo' : 'Inativo'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Seção de Veículos */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Veículos</h2>
          <button
            onClick={handleCreateVehicle}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Adicionar Veículo
          </button>
        </div>

        <div className="grid gap-4">
          {vehicles.map(vehicle => (
            <div key={vehicle.id} className="border p-4 rounded">
              <h3 className="font-semibold">{vehicle.title}</h3>
              <p className="text-sm text-gray-600">Marca: {vehicle.brand}</p>
              <p className="text-sm text-gray-600">Modelo: {vehicle.model}</p>
              <p className="text-sm text-gray-600">Ano: {vehicle.year}</p>
              <p className="text-sm text-gray-600">Preço: R$ {vehicle.price.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Seção de Leads */}
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Leads</h2>
        <div className="grid gap-4">
          {leads.map(lead => (
            <div key={lead.id} className="border p-4 rounded">
              <h3 className="font-semibold">{lead.name}</h3>
              <p className="text-sm text-gray-600">Email: {lead.email}</p>
              <p className="text-sm text-gray-600">Telefone: {lead.phone || 'N/A'}</p>
              <p className="text-sm text-gray-600">Status: {lead.status}</p>
              <p className="text-sm text-gray-600">Fonte: {lead.source}</p>
              <div className="mt-2 space-x-2">
                <select
                  onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                  value={lead.status}
                  className="border px-2 py-1 rounded text-sm"
                >
                  <option value="novo">Novo</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="convertido">Convertido</option>
                  <option value="perdido">Perdido</option>
                </select>
                <select
                  onChange={(e) => handleAssignLead(lead.id, parseInt(e.target.value))}
                  value={lead.assigned_to || ''}
                  className="border px-2 py-1 rounded text-sm"
                >
                  <option value="">Sem atribuição</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Botão de Recarregar */}
      <div className="text-center">
        <button
          onClick={loadData}
          className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
        >
          Recarregar Dados
        </button>
      </div>
    </div>
  );
}
