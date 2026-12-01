import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError, api, fieldError, naira } from '../../lib/api'
import { ErrorState, Field, Skeleton } from '../../components/ui'
import { useToast } from '../../lib/toast'

interface MonthlyRevenueData {
  month: string
  verified_sales: string
  manual_adjustment: string
  total: string
  available_months: string[]
}

interface RevenueForm {
  manual_adjustment: string
}

function monthLabel(month: string) {
  const [year, number] = month.split('-').map(Number)
  return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(year, number - 1, 1))
}

export default function MonthlyRevenue() {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [saveError, setSaveError] = useState<unknown>(null)
  const [selectedMonth, setSelectedMonth] = useState('')
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'monthly-revenue', selectedMonth],
    queryFn: () => api<MonthlyRevenueData>(`/admin/monthly-revenue/${selectedMonth ? `?month=${encodeURIComponent(selectedMonth)}` : ''}`),
  })
  const { register, handleSubmit, reset, watch, formState: { isSubmitting, isDirty } } = useForm<RevenueForm>({
    values: data ? { manual_adjustment: data.manual_adjustment } : undefined,
    resetOptions: { keepDirtyValues: true },
  })

  if (isError) return <ErrorState message="Couldn’t load monthly revenue." onRetry={() => refetch()} />
  if (isLoading || !data) return <Skeleton className="h-72" />

  const manualAmount = watch('manual_adjustment')
  const monthlyTotal = Number(data.verified_sales) + Number(manualAmount || 0)
  const save = handleSubmit(async (form) => {
    setSaveError(null)
    try {
      const updated = await api<MonthlyRevenueData>('/admin/monthly-revenue/', {
        method: 'PATCH',
        body: { ...form, month: data.month },
      })
      reset({ manual_adjustment: updated.manual_adjustment })
      setSelectedMonth(updated.month)
      queryClient.setQueryData(['admin', 'monthly-revenue', updated.month], updated)
      queryClient.invalidateQueries({ queryKey: ['admin', 'monthly-revenue'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
      toast('Monthly revenue saved')
    } catch (error) {
      setSaveError(error)
      toast(error instanceof ApiError ? 'Please fix the highlighted amount' : 'Save failed', 'error')
    }
  })

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Monthly revenue</h1>
          <p className="mt-2 text-sm text-muted">Revenue for {monthLabel(data.month)}. Verified payments are counted by the date they were confirmed.</p>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Month</span>
          <select className="input min-w-44" value={data.month} onChange={(event) => setSelectedMonth(event.target.value)}>
            {data.available_months.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}
          </select>
        </label>
      </div>
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Monthly revenue summary">
        <div className="card p-4"><p className="text-xs text-muted">Verified payments</p><p className="mt-2 font-serif text-2xl">{naira(data.verified_sales)}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">Manual adjustment</p><p className="mt-2 font-serif text-2xl">{naira(data.manual_adjustment)}</p></div>
        <div className="card p-4"><p className="text-xs text-muted">Total this month</p><p className="mt-2 font-serif text-2xl">{naira(data.total)}</p></div>
      </section>
      <form key={data.month} onSubmit={save} className="card max-w-xl space-y-4 p-5">
        <div>
          <h2 className="text-2xl">Edit manual adjustment</h2>
          <p className="mt-1 text-sm text-muted">This amount is added to verified payments for this month. It does not change order records.</p>
        </div>
        <Field label="Manual adjustment (₦)" htmlFor="manual_adjustment" error={fieldError(saveError, 'manual_adjustment')}>
          <input id="manual_adjustment" type="number" min="0" step="0.01" className="input" {...register('manual_adjustment', { required: 'Enter an amount.', min: { value: 0, message: 'Amount cannot be negative.' } })} />
        </Field>
        <p className="text-sm text-muted">Total after this change: <strong className="text-ink">{naira(monthlyTotal)}</strong></p>
        <button className="btn-primary" disabled={isSubmitting || !isDirty}>{isSubmitting ? 'Saving…' : 'Save adjustment'}</button>
      </form>
    </div>
  )
}
