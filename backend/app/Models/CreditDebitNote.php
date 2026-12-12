<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CreditDebitNote extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'note_no',
        'note_type',
        'note_date',
        'party_type',
        'party_id',
        'original_invoice_id',
        'original_purchase_invoice_id',
        'reason',
        'tax_code_id',
        'taxable_value',
        'tax_amount',
        'cgst',
        'sgst',
        'igst',
        'total',
        'status',
        'journal_entry_id',
        'created_by',
    ];

    protected $casts = [
        'note_date' => 'date',
        'taxable_value' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'cgst' => 'decimal:2',
        'sgst' => 'decimal:2',
        'igst' => 'decimal:2',
        'total' => 'decimal:2',
    ];

    public function originalInvoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class, 'original_invoice_id');
    }

    public function originalPurchaseInvoice(): BelongsTo
    {
        return $this->belongsTo(PurchaseInvoice::class, 'original_purchase_invoice_id');
    }
}
