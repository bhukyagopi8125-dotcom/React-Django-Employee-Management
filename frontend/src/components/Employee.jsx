import { useState, useEffect } from 'react'
import axios from 'axios'

function Employee() {
  const [employees, setEmployees] = useState([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [salary, setSalary] = useState('')
  const [editId, setEditId] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const API_URL = 'http://127.0.0.1:8000/api/employees/'

  const getEmployees = () => {
    axios.get(API_URL)
      .then(response => setEmployees(response.data))
      .catch(error => console.log(error))
  }

  useEffect(() => {
    getEmployees()
  }, [])

  const clearForm = () => {
    setName('')
    setEmail('')
    setSalary('')
    setEditId(null)
    setError('')
  }

  const saveEmployee = (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!name.trim()) {
      setError('Please enter employee name.')
      return
    }

    if (!email.trim()) {
      setError('Please enter employee email.')
      return
    }

    if (!salary || Number(salary) <= 0) {
      setError('Salary must be greater than zero.')
      return
    }

    const employeeData = {
      name: name.trim(),
      email: email.trim(),
      salary
    }

    setLoading(true)

    const request = editId
      ? axios.put(`${API_URL}${editId}/`, employeeData)
      : axios.post(API_URL, employeeData)

    request
      .then(() => {
        const message = editId
          ? 'Employee updated successfully!'
          : 'Employee added successfully!'

        clearForm()
        setSuccess(message)
        getEmployees()
      })
      .catch(error => {
        const data = error.response?.data

        if (data?.email) {
          setError('This email already exists or is invalid.')
        } else {
          setError('Something went wrong. Please check the details.')
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const editEmployee = (employee) => {
    setEditId(employee.id)
    setName(employee.name)
    setEmail(employee.email)
    setSalary(employee.salary)
    setError('')
    setSuccess('')
  }

  const deleteEmployee = (id) => {
    if (!window.confirm('Delete this employee?')) return

    setSuccess('')
    setError('')
    setDeletingId(id)

    axios.delete(`${API_URL}${id}/`)
      .then(() => {
        setSuccess('Employee deleted successfully!')
        getEmployees()
      })
      .catch(error => {
        setError('Unable to delete employee.')
        console.log(error)
      })
      .finally(() => {
        setDeletingId(null)
      })
  }

  const filteredEmployees = employees.filter(employee =>
    employee.name.toLowerCase().includes(search.toLowerCase()) ||
    employee.email.toLowerCase().includes(search.toLowerCase())
  )

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary), 0
  )

  const averageSalary = employees.length
    ? totalSalary / employees.length
    : 0

  return (
    <div className="container">
      <h1>Employee Management System</h1>

      <div className="dashboard">
        <h2>Total Employees: {employees.length}</h2>
        <h2>Total Salary: ₹{totalSalary.toLocaleString('en-IN')}</h2>
        <h2>Average Salary: ₹{averageSalary.toLocaleString('en-IN', {
          maximumFractionDigits: 2
        })}</h2>
      </div>

      <h2>{editId ? 'Update Employee' : 'Add Employee'}</h2>

      <form onSubmit={saveEmployee}>
        <input
          placeholder="Employee Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Employee Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Employee Salary"
          value={salary}
          onChange={e => setSalary(e.target.value)}
          required
        />

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : editId
              ? 'Update Employee'
              : 'Add Employee'}
        </button>

        {editId && (
          <button type="button" onClick={clearForm} disabled={loading}>
            Cancel
          </button>
        )}
      </form>

      <h2>Employee List</h2>

      <input
        placeholder="Search by name or email..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {filteredEmployees.map(employee => (
        <div key={employee.id} className="employee-card">
          <h3>{employee.name}</h3>
          <p>{employee.email}</p>
          <p>Salary: ₹{employee.salary}</p>

          <button
            onClick={() => editEmployee(employee)}
            disabled={deletingId !== null}
          >
            Edit
          </button>

          <button
            onClick={() => deleteEmployee(employee.id)}
            disabled={deletingId !== null}
          >
            {deletingId === employee.id ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      ))}

      {filteredEmployees.length === 0 && <p>No employees found.</p>}
    </div>
  )
}

export default Employee