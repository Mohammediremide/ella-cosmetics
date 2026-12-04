import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, ApiError, naira } from '../lib/api'
import { useToast } from '../lib/toast'
import type { Order } from '../lib/types'
import { Modal } from './ui'

type PaymentTarget = ({ itemId: number; label: string; amount: string } | { deliveryFee: true; label: string; amount: string }) & { verified: boolean }

export function ItemPaymentVerification({ order, onUpdated }: { order: Order; onUpdated?: (order: Order) => void }) {
  const [target, setTarget] = useState<PaymentTarget | null>(null)
  const qc = useQueryClient(), toast = useToast()
  const verify = useMutation({
    mutationFn: () => {
      if (!target) throw new Error('Select an item before verifying payment.')
      return api<Order>(`/admin/orders/${order.id}/item-payment/`, {
        method: 'POST',
        body: { ...('itemId' in target ? { item_id: target.itemId } : { delivery_fee: true }), verified: target.verified },
      })
    },
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ['admin'] })
      onUpdated?.(updated)
      toast(target?.verified ? `Payment confirmed for ${target.label}` : `Payment verification undone for ${target?.label}`)
      setTarget(null)
    },
    onError: (error) => toast(error instanceof ApiError ? error.message : 'Payment could not be updated', 'error'),
  })

  return (
    <section className="mt-4 rounded-brand border border-taupe/20 p-3">
      <p className="mb-2 text-xs uppercase tracking-wider text-muted">Verify payments item by item</p>
      <p className="mb-3 text-xs text-muted">Confirm each amount only after it has arrived in the bank account.</p>
      <div className="space-y-2">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={item.payment_verified} disabled aria-label={`${item.product_name} payment verified`} />
            <span className="min-w-0 flex-1">{item.product_name} × {item.quantity}</span>
            <span>{naira(item.line_total)}</span>
            <button className={item.payment_verified ? 'btn-outline border-red-300 text-red-700' : 'btn-outline'} disabled={verify.isPending || order.fulfilment_status !== 'pending'}
              onClick={() => setTarget({ itemId: item.id, label: item.product_name, amount: item.line_total, verified: !item.payment_verified })}>
              {order.fulfilment_status !== 'pending' ? 'Locked' : item.payment_verified ? 'Undo' : 'Verify'}
            </button>
          </div>
        ))}
        {Number(order.delivery_fee) > 0 && (
          <div className="flex items-center gap-3 border-t border-taupe/20 pt-2 text-sm">
            <input type="checkbox" checked={order.delivery_fee_verified} disabled aria-label="Delivery fee payment verified" />
            <span className="min-w-0 flex-1">Delivery fee</span>
            <span>{naira(order.delivery_fee)}</span>
            <button className={order.delivery_fee_verified ? 'btn-outline border-red-300 text-red-700' : 'btn-outline'} disabled={verify.isPending || order.fulfilment_status !== 'pending'}
              onClick={() => setTarget({ deliveryFee: true, label: 'delivery fee', amount: order.delivery_fee, verified: !order.delivery_fee_verified })}>
              {order.fulfilment_status !== 'pending' ? 'Locked' : order.delivery_fee_verified ? 'Undo' : 'Verify'}
            </button>
          </div>
        )}
      </div>
      <Modal open={!!target} title={target?.verified ? `Verify ${target.label} payment` : `Undo ${target?.label ?? ''} payment verification`} onClose={() => !verify.isPending && setTarget(null)}>
        <p className="text-sm">{target?.verified
          ? `Confirm that ${naira(target.amount)} for this part of order ${order.reference} has reached the bank account.`
          : `Undo confirmation of ${naira(target?.amount ?? 0)} for this part of order ${order.reference}. This amount will be removed from verified sales.`}</p>
        <div className="mt-5 flex justify-end gap-3">
          <button className="btn-ghost" disabled={verify.isPending} onClick={() => setTarget(null)}>Cancel</button>
          <button className={target?.verified ? 'btn-primary' : 'btn-outline border-red-300 text-red-700'} disabled={verify.isPending} onClick={() => verify.mutate()}>
            {verify.isPending ? target?.verified ? 'Verifying…' : 'Undoing…' : target?.verified ? 'Confirm payment' : 'Undo verification'}
          </button>
        </div>
      </Modal>
    </section>
  )
}
