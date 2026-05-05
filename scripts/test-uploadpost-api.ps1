# Test Upload-Post API connection
# Usage: .\scripts\test-uploadpost-api.ps1

$TOKEN = $env:UPLOADPOST_TOKEN
if (-not $TOKEN -or $TOKEN -eq "PASTE_YOUR_API_KEY_HERE") {
    Write-Host "Error: Set UPLOADPOST_TOKEN in .env file" -ForegroundColor Red
    exit 1
}

$headers = @{ "Authorization" = "Apikey $TOKEN" }
$url = "https://api.upload-post.com/api/current-user"

Write-Host "Testing Upload-Post API..." -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $url -Headers $headers -Method Get
    Write-Host "Success! API connected." -ForegroundColor Green
    $response | ConvertTo-Json
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = [System.IO.StreamReader]::new($_.Exception.Response.GetResponseStream())
        Write-Host "Response: $($reader.ReadToEnd())" -ForegroundColor Yellow
    }
}
