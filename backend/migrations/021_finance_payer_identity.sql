-- Preserve the actual payer separately from the staff account recording a payment.
ALTER TABLE finance_payments ADD COLUMN payer_name VARCHAR(180);
