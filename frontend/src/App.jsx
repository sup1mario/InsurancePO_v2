import './App.css'
import { useEffect, useState } from 'react'

const API = {
  customers: '/api/customers',
  policies: '/api/policies',
  claims: '/api/claims'
}

function App() {
  const [page, setPage] = useState('Dashboard')

  const [customers, setCustomers] = useState([])
  const [policies, setPolicies] = useState([])
  const [claims, setClaims] = useState([])

  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const [customerForm, setCustomerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: ''
  })

  const [policyForm, setPolicyForm] = useState({
    policyNumber: '',
    policyType: 'MOTOR',
    status: 'ACTIVE',
    premiumAmount: '',
    coverageAmount: '',
    startDate: '',
    endDate: '',
    customerId: ''
  })

  const [claimForm, setClaimForm] = useState({
    claimNumber: '',
    claimAmount: '',
    description: '',
    claimDate: '',
    status: 'PENDING',
    policyId: ''
  })

  const loadData = async () => {
    setLoading(true)

    try {
      const [customerRes, policyRes, claimRes] = await Promise.all([
        fetch(API.customers),
        fetch(API.policies),
        fetch(API.claims)
      ])

      if (!customerRes.ok || !policyRes.ok || !claimRes.ok) {
        throw new Error('Could not load project data')
      }

      const [customerData, policyData, claimData] = await Promise.all([
        customerRes.json(),
        policyRes.json(),
        claimRes.json()
      ])

      setCustomers(customerData)
      setPolicies(policyData)
      setClaims(claimData)
    } catch (error) {
      console.error(error)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const submitData = async (url, method, data) => {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || 'Request failed')
    }

    return response
  }

  const handleCustomerSubmit = async (e) => {
    e.preventDefault()

    try {
      await submitData(API.customers, 'POST', customerForm)

      setCustomerForm({
        fullName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        address: ''
      })

      await loadData()
      alert('Customer added successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  const handlePolicySubmit = async (e) => {
    e.preventDefault()

    try {
      const data = {
        policyNumber: policyForm.policyNumber,
        policyType: policyForm.policyType,
        status: policyForm.status,
        premiumAmount: Number(policyForm.premiumAmount),
        coverageAmount: Number(policyForm.coverageAmount),
        startDate: policyForm.startDate,
        endDate: policyForm.endDate,
        customer: {
          id: Number(policyForm.customerId)
        }
      }

      await submitData(API.policies, 'POST', data)

      setPolicyForm({
        policyNumber: '',
        policyType: 'MOTOR',
        status: 'ACTIVE',
        premiumAmount: '',
        coverageAmount: '',
        startDate: '',
        endDate: '',
        customerId: ''
      })

      await loadData()
      alert('Policy created successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  const handleClaimSubmit = async (e) => {
    e.preventDefault()

    try {
      const data = {
        claimNumber: claimForm.claimNumber,
        claimAmount: Number(claimForm.claimAmount),
        description: claimForm.description,
        claimDate: claimForm.claimDate,
        status: claimForm.status,
        policy: {
          id: Number(claimForm.policyId)
        }
      }

      await submitData(API.claims, 'POST', data)

      setClaimForm({
        claimNumber: '',
        claimAmount: '',
        description: '',
        claimDate: '',
        status: 'PENDING',
        policyId: ''
      })

      await loadData()
      alert('Claim created successfully!')
    } catch (error) {
      alert(error.message)
    }
  }

  const handleDelete = async (url, itemName) => {
    if (!window.confirm(`Are you sure you want to delete this ${itemName}?`)) {
      return
    }

    try {
      const response = await fetch(url, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(`Could not delete ${itemName}. It may be linked to another record.`)
      }

      await loadData()
      alert(`${itemName} deleted successfully!`)
    } catch (error) {
      alert(error.message)
    }
  }

  const updateClaimStatus = async (id, status) => {
    try {
      await submitData(
        `/api/claims/${id}/status`,
        'PATCH',
        status
      )

      await loadData()
      alert('Claim status updated!')
    } catch (error) {
      alert(error.message)
    }
  }

  const getCustomerName = (customer) => {
    if (!customer) return 'Unknown'
    return customer.fullName || 'Unknown'
  }

  const getPolicyNumber = (policy) => {
    if (!policy) return 'Unknown'
    return policy.policyNumber || 'Unknown'
  }

  const filteredCustomers = customers.filter(customer =>
    `${customer.fullName} ${customer.email} ${customer.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const filteredPolicies = policies.filter(policy =>
    `${policy.policyNumber} ${policy.policyType} ${getCustomerName(policy.customer)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const filteredClaims = claims.filter(claim =>
    `${claim.claimNumber} ${claim.status} ${getPolicyNumber(claim.policy)}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const pendingClaims = claims.filter(
    claim => claim.status === 'PENDING'
  ).length

  const money = (amount) =>
    Number(amount || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR'
    })

  const renderDashboard = () => (
    <>
      <section className="stats">
        <div className="stat-card">
          <h3>Total Customers</h3>
          <h2>{customers.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Policies</h3>
          <h2>{policies.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Total Claims</h3>
          <h2>{claims.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending Claims</h3>
          <h2>{pendingClaims}</h2>
        </div>
      </section>

      <section className="content">
        <h2>Welcome to InsurancePO</h2>
        <p>Insurance Management System</p>

        <h3>Recent Claims</h3>

        {claims.length === 0 ? (
          <p>No claims available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Claim Number</th>
                <th>Policy</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {claims.slice(0, 5).map(claim => (
                <tr key={claim.id}>
                  <td>{claim.claimNumber}</td>
                  <td>{getPolicyNumber(claim.policy)}</td>
                  <td>{money(claim.claimAmount)}</td>
                  <td>{claim.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )

  const renderCustomers = () => (
    <>
      <section className="content">
        <h2>Add Customer</h2>

        <form onSubmit={handleCustomerSubmit}>
          <input
            placeholder="Full Name"
            value={customerForm.fullName}
            onChange={e => setCustomerForm({
              ...customerForm,
              fullName: e.target.value
            })}
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={customerForm.email}
            onChange={e => setCustomerForm({
              ...customerForm,
              email: e.target.value
            })}
            required
          />

          <input
            placeholder="Phone"
            value={customerForm.phone}
            onChange={e => setCustomerForm({
              ...customerForm,
              phone: e.target.value
            })}
            required
          />

          <input
            type="date"
            value={customerForm.dateOfBirth}
            onChange={e => setCustomerForm({
              ...customerForm,
              dateOfBirth: e.target.value
            })}
          />

          <input
            placeholder="Address"
            value={customerForm.address}
            onChange={e => setCustomerForm({
              ...customerForm,
              address: e.target.value
            })}
          />

          <button type="submit">Add Customer</button>
        </form>
      </section>

      <section className="content">
        <h2>All Customers ({customers.length})</h2>

        <input
          placeholder="Search customers..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredCustomers.map(customer => (
              <tr key={customer.id}>
                <td>{customer.id}</td>
                <td>{customer.fullName}</td>
                <td>{customer.email}</td>
                <td>{customer.phone}</td>
                <td>
                  <button onClick={() =>
                    handleDelete(`${API.customers}/${customer.id}`, 'customer')
                  }>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )

  const renderPolicies = () => (
    <>
      <section className="content">
        <h2>Create Policy</h2>

        <form onSubmit={handlePolicySubmit}>
          <input
            placeholder="Policy Number"
            value={policyForm.policyNumber}
            onChange={e => setPolicyForm({
              ...policyForm,
              policyNumber: e.target.value
            })}
            required
          />

          <select
            value={policyForm.policyType}
            onChange={e => setPolicyForm({
              ...policyForm,
              policyType: e.target.value
            })}
          >
            <option value="MOTOR">Motor</option>
            <option value="HEALTH">Health</option>
            <option value="LIFE">Life</option>
            <option value="TRAVEL">Travel</option>
            <option value="HOME">Home</option>
          </select>

          <select
            value={policyForm.status}
            onChange={e => setPolicyForm({
              ...policyForm,
              status: e.target.value
            })}
          >
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <input
            type="number"
            placeholder="Premium Amount"
            value={policyForm.premiumAmount}
            onChange={e => setPolicyForm({
              ...policyForm,
              premiumAmount: e.target.value
            })}
            required
          />

          <input
            type="number"
            placeholder="Coverage Amount"
            value={policyForm.coverageAmount}
            onChange={e => setPolicyForm({
              ...policyForm,
              coverageAmount: e.target.value
            })}
            required
          />

          <label>Start Date</label>
          <input
            type="date"
            value={policyForm.startDate}
            onChange={e => setPolicyForm({
              ...policyForm,
              startDate: e.target.value
            })}
            required
          />

          <label>End Date</label>
          <input
            type="date"
            value={policyForm.endDate}
            onChange={e => setPolicyForm({
              ...policyForm,
              endDate: e.target.value
            })}
            required
          />

          <select
            value={policyForm.customerId}
            onChange={e => setPolicyForm({
              ...policyForm,
              customerId: e.target.value
            })}
            required
          >
            <option value="">Select Customer</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.fullName} (ID: {customer.id})
              </option>
            ))}
          </select>

          <button type="submit">Create Policy</button>
        </form>
      </section>

      <section className="content">
        <h2>All Policies ({policies.length})</h2>

        <input
          placeholder="Search policies..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>Policy Number</th>
              <th>Customer</th>
              <th>Type</th>
              <th>Premium</th>
              <th>Coverage</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredPolicies.map(policy => (
              <tr key={policy.id}>
                <td>{policy.policyNumber}</td>
                <td>{getCustomerName(policy.customer)}</td>
                <td>{policy.policyType}</td>
                <td>{money(policy.premiumAmount)}</td>
                <td>{money(policy.coverageAmount)}</td>
                <td>{policy.status}</td>
                <td>
                  <button onClick={() =>
                    handleDelete(`${API.policies}/${policy.id}`, 'policy')
                  }>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )

  const renderClaims = () => (
    <>
      <section className="content">
        <h2>Create Claim</h2>

        <form onSubmit={handleClaimSubmit}>
          <input
            placeholder="Claim Number"
            value={claimForm.claimNumber}
            onChange={e => setClaimForm({
              ...claimForm,
              claimNumber: e.target.value
            })}
            required
          />

          <input
            type="number"
            placeholder="Claim Amount"
            value={claimForm.claimAmount}
            onChange={e => setClaimForm({
              ...claimForm,
              claimAmount: e.target.value
            })}
            required
          />

          <input
            placeholder="Description"
            value={claimForm.description}
            onChange={e => setClaimForm({
              ...claimForm,
              description: e.target.value
            })}
          />

          <label>Claim Date</label>
          <input
            type="date"
            value={claimForm.claimDate}
            onChange={e => setClaimForm({
              ...claimForm,
              claimDate: e.target.value
            })}
            required
          />

          <select
            value={claimForm.status}
            onChange={e => setClaimForm({
              ...claimForm,
              status: e.target.value
            })}
          >
            <option value="PENDING">Pending</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="SETTLED">Settled</option>
          </select>

          <select
            value={claimForm.policyId}
            onChange={e => setClaimForm({
              ...claimForm,
              policyId: e.target.value
            })}
            required
          >
            <option value="">Select Policy</option>
            {policies.map(policy => (
              <option key={policy.id} value={policy.id}>
                {policy.policyNumber} - {getCustomerName(policy.customer)}
              </option>
            ))}
          </select>

          <button type="submit">Create Claim</button>
        </form>
      </section>

      <section className="content">
        <h2>All Claims ({claims.length})</h2>

        <input
          placeholder="Search claims..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <table>
          <thead>
            <tr>
              <th>Claim Number</th>
              <th>Policy</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Update Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredClaims.map(claim => (
              <tr key={claim.id}>
                <td>{claim.claimNumber}</td>
                <td>{getPolicyNumber(claim.policy)}</td>
                <td>{money(claim.claimAmount)}</td>
                <td>{claim.claimDate}</td>
                <td>{claim.status}</td>
                <td>
                  <select
                    value={claim.status}
                    onChange={e => updateClaimStatus(claim.id, e.target.value)}
                  >
                    <option value="PENDING">Pending</option>
                    <option value="UNDER_REVIEW">Under Review</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="SETTLED">Settled</option>
                  </select>
                </td>
                <td>
                  <button onClick={() =>
                    handleDelete(`${API.claims}/${claim.id}`, 'claim')
                  }>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>InsurancePO</h2>

        <nav>
          {['Dashboard', 'Customers', 'Policies', 'Claims'].map(item => (
            <p
              key={item}
              className={page === item ? 'active' : ''}
              onClick={() => {
                setPage(item)
                setSearch('')
              }}
              style={{ cursor: 'pointer' }}
            >
              {item}
            </p>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>{page}</h1>
            <p>Insurance Management System</p>
          </div>

          <button>Admin</button>
        </header>

        {loading && <p>Loading data...</p>}

        {page === 'Dashboard' && renderDashboard()}
        {page === 'Customers' && renderCustomers()}
        {page === 'Policies' && renderPolicies()}
        {page === 'Claims' && renderClaims()}
      </main>
    </div>
  )
}

export default App