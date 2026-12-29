import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { changePassword } from '../../services/authService'
import PortalBanner from '../../components/PortalBanner'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import Alert from '../../components/common/Alert'

export const Profile = () => {
  const { user } = useAuth()
  const [passData, setPassData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setPassData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  // Password complexity checks
  const passLength = passData.newPassword.length >= 8 && passData.newPassword.length <= 16
  const passUpper = /[A-Z]/.test(passData.newPassword)
  const passSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(passData.newPassword)

  const validate = () => {
    const errs = {}
    if (!passData.oldPassword) errs.oldPassword = 'Current password is required'
    if (!passData.newPassword) errs.newPassword = 'New password is required'
    else if (!passLength || !passUpper || !passSpecial) {
      errs.newPassword = 'Password does not meet required complexity standards'
    }

    if (passData.newPassword !== passData.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setApiError('')
    setSuccessMsg('')

    if (!validate()) return

    setLoading(true)
    try {
      await changePassword(passData.oldPassword, passData.newPassword)
      setSuccessMsg('Your password has been updated successfully.')
      setPassData({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setApiError(err.message || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PortalBanner title="Account Settings" eyebrow="My account" description="View your account details and update your password." />
      <div className="profile-grid">
        <section className="profile-sheet">
          <div className="profile-identity">
            <span className="profile-initial" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <div>
              <h2>{user.name}</h2>
              <p>{{ ADMIN: 'Administrator', STORE_OWNER: 'Store owner', USER: 'Customer' }[user.role]}</p>
            </div>
          </div>
          <dl>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>Address</dt><dd>{user.address || 'Address unavailable'}</dd>
          </dl>
        </section>

        <section className="profile-sheet profile-password">
            <h2>Change password</h2>
            <p className="profile-hint">Enter your current password to confirm the change.</p>

            {apiError && <Alert type="error" message={apiError} onClose={() => setApiError('')} />}
            {successMsg && <Alert type="success" message={successMsg} />}

            <form onSubmit={handlePasswordSubmit} className="space-y-3 pt-1">
              <Input
                label="Current Password"
                id="oldPassword"
                name="oldPassword"
                type="password"
                autoComplete="current-password"
                value={passData.oldPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                error={errors.oldPassword}
              />

              <Input
                label="New Password"
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                value={passData.newPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                error={errors.newPassword}
              />

              {/* Password Requirements Helper */}
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-150 dark:border-slate-800 text-xs space-y-1">
                <p className="font-medium text-slate-600 dark:text-slate-400 text-[11px] mb-1">Password Requirements:</p>
                <div className={`flex items-center gap-1.5 ${passLength ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  <span>{passLength ? '✓' : '○'}</span>
                  <span>8 to 16 characters</span>
                </div>
                <div className={`flex items-center gap-1.5 ${passUpper ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  <span>{passUpper ? '✓' : '○'}</span>
                  <span>At least one uppercase letter (A-Z)</span>
                </div>
                <div className={`flex items-center gap-1.5 ${passSpecial ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                  <span>{passSpecial ? '✓' : '○'}</span>
                  <span>At least one special character (!@#$%...)</span>
                </div>
              </div>

              <Input
                label="Confirm New Password"
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={passData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
                error={errors.confirmPassword}
              />

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <Button type="submit" variant="primary" size="sm" loading={loading}>
                  Update Password
                </Button>
              </div>
            </form>
        </section>
      </div>
    </div>
  )
}

export default Profile
