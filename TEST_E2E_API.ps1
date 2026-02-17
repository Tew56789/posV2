$ErrorActionPreference = 'Stop'

function Step($msg) {
  Write-Host "`n[STEP] $msg"
}

$base = 'http://localhost:5000/api'

Step 'Login as admin'
$loginBody = @{ username = 'admin'; password = '123456' } | ConvertTo-Json
$login = Invoke-RestMethod -Uri "$base/auth/login" -Method Post -ContentType 'application/json' -Body $loginBody
$token = $login.token
if (-not $token) { throw 'No token returned from login' }
$headers = @{ Authorization = "Bearer $token" }
Write-Host 'OK login'

Step 'Customer CRUD'
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$phone = "09999$($ts.ToString().Substring($ts.ToString().Length - 5))"
$createCustomerBody = @{
  customer_name = 'E2E Customer'
  phone = $phone
  email = 'e2e@example.com'
  address = 'Bangkok'
  member_status = 'gold'
} | ConvertTo-Json
$createdCustomer = Invoke-RestMethod -Uri "$base/customers" -Method Post -Headers $headers -ContentType 'application/json' -Body $createCustomerBody
$customerId = $createdCustomer.data._id
if (-not $customerId) { throw 'Customer create failed' }

$updateCustomerBody = @{
  customer_name = 'E2E Customer Updated'
  phone = $phone
  member_status = 'vip'
} | ConvertTo-Json
$updatedCustomer = Invoke-RestMethod -Uri "$base/customers/$customerId" -Method Put -Headers $headers -ContentType 'application/json' -Body $updateCustomerBody
if ($updatedCustomer.data.member_status -ne 'vip') { throw 'Customer update failed' }

$deleteCustomer = Invoke-RestMethod -Uri "$base/customers/$customerId" -Method Delete -Headers $headers
if (-not $deleteCustomer.success) { throw 'Customer delete failed' }
Write-Host 'OK customer CRUD'

Step 'Inventory Adjustment CRUD'
$products = Invoke-RestMethod -Uri "$base/products" -Method Get -Headers $headers
$product = $products.data | Select-Object -First 1
if (-not $product) { throw 'No product found for adjustment test' }

$adjCreateBody = @{
  product_id = $product._id
  adjustment_type = 'increase'
  quantity_changed = 1
  reason = 'manual_adjustment'
  description = 'e2e'
} | ConvertTo-Json
$adjCreated = Invoke-RestMethod -Uri "$base/inventory/adjustments" -Method Post -Headers $headers -ContentType 'application/json' -Body $adjCreateBody
$adjId = $adjCreated.data._id
if (-not $adjId) { throw 'Adjustment create failed' }

$adjUpdateBody = @{
  product_id = $product._id
  adjustment_type = 'decrease'
  quantity_changed = 1
  reason = 'correction'
  description = 'e2e update'
} | ConvertTo-Json
$adjUpdated = Invoke-RestMethod -Uri "$base/inventory/adjustments/$adjId" -Method Put -Headers $headers -ContentType 'application/json' -Body $adjUpdateBody
if ($adjUpdated.data.reason -ne 'correction') { throw 'Adjustment update failed' }

$adjDeleted = Invoke-RestMethod -Uri "$base/inventory/adjustments/$adjId" -Method Delete -Headers $headers
if (-not $adjDeleted.success) { throw 'Adjustment delete failed' }
Write-Host 'OK adjustment CRUD'

Step 'Inventory Transfer CRUD + pending route'
$trCreateBody = @{
  product_id = $product._id
  from_location = 'Warehouse A'
  to_location = 'Warehouse B'
  quantity = 1
  transfer_reason = 'other'
} | ConvertTo-Json
$trCreated = Invoke-RestMethod -Uri "$base/inventory/transfers" -Method Post -Headers $headers -ContentType 'application/json' -Body $trCreateBody
$trId = $trCreated.data._id
if (-not $trId) { throw 'Transfer create failed' }

$trUpdateBody = @{
  from_location = 'Warehouse X'
  to_location = 'Warehouse Y'
  quantity = 1
  transfer_reason = 'rebalance'
} | ConvertTo-Json
$trUpdated = Invoke-RestMethod -Uri "$base/inventory/transfers/$trId" -Method Put -Headers $headers -ContentType 'application/json' -Body $trUpdateBody
if ($trUpdated.data.transfer_reason -ne 'rebalance') { throw 'Transfer update failed' }

$pending = Invoke-RestMethod -Uri "$base/inventory/transfers/pending" -Method Get -Headers $headers
if (-not $pending.success) { throw 'Pending transfers route failed' }

$trDeleted = Invoke-RestMethod -Uri "$base/inventory/transfers/$trId" -Method Delete -Headers $headers
if (-not $trDeleted.success) { throw 'Transfer delete failed' }
Write-Host 'OK transfer CRUD + pending'

Step 'Reports monthly month parsing'
$now = Get-Date
$month = $now.Month
$year = $now.Year
$monthly = Invoke-RestMethod -Uri "$base/reports/monthly-sales?month=$month&year=$year" -Method Get -Headers $headers
if (-not $monthly.success) { throw 'Monthly report failed' }
if ($monthly.data.month -ne $month) { throw "Monthly report month mismatch. expected $month got $($monthly.data.month)" }
Write-Host 'OK reports month parsing'

Write-Host "`nALL E2E API TESTS PASSED"
