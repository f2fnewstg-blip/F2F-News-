$base = "http://localhost:3000"
$env = @{}
Get-Content .env | ForEach-Object { if ($_ -match '^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$') { $env[$Matches[1]] = $Matches[2] } }
$sess = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$csrf = (Invoke-RestMethod "$base/api/auth/csrf" -WebSession $sess).csrfToken
try {
  Invoke-WebRequest "$base/api/auth/callback/credentials" -Method POST -WebSession $sess -MaximumRedirection 0 -Body @{ csrfToken = $csrf; email = $env.ADMIN_EMAIL; password = $env.ADMIN_PASSWORD; json = "true" } -ErrorAction Stop | Out-Null
} catch { }
function J($method, $path, $body) {
  try {
    $p = @{ Uri = "$base$path"; Method = $method; WebSession = $sess; UseBasicParsing = $true; ErrorAction = "Stop" }
    if ($body) { $p.Body = ($body | ConvertTo-Json -Depth 5 -Compress); $p.ContentType = "application/json; charset=utf-8" }
    $r = Invoke-WebRequest @p
    Write-Host ("{0} {1}" -f $r.StatusCode, ($r.Content.Substring(0, [Math]::Min(260, $r.Content.Length))))
    return ($r.Content | ConvertFrom-Json)
  } catch {
    $resp = $_.Exception.Response
    $txt = ""
    if ($resp) { $txt = $_.ErrorDetails.Message }
    Write-Host ("{0} {1}" -f [int]$resp.StatusCode, $txt)
  }
}
"--- session"; (Invoke-RestMethod "$base/api/auth/session" -WebSession $sess) | ConvertTo-Json -Compress
"--- categories"; $c = J GET "/api/admin/categories" $null
$catId = $c.items[0].id
"--- create news"
$n = J POST "/api/admin/news" @{ title = "Smoke test article"; content = "<p>Hello world this is a smoke test body</p><h2>Heading</h2>"; categoryid = $catId; status = "DRAFT"; tags = @("Smoke", "Test") }
$id = $n.id
"--- rename slug + publish"
J PATCH "/api/admin/news/$id" @{ slug = "smoke-renamed"; status = "PUBLISHED" } | Out-Null
"--- schedule in past (expect 400)"
J PATCH "/api/admin/news/$id" @{ status = "SCHEDULED"; scheduledat = "2020-01-01T00:00:00Z" } | Out-Null
"--- schedule 3s ahead"
$soon = (Get-Date).ToUniversalTime().AddSeconds(3).ToString("o")
J PATCH "/api/admin/news/$id" @{ status = "SCHEDULED"; scheduledat = $soon } | Out-Null
Start-Sleep -Seconds 5
"--- get (should be auto-published)"
J GET "/api/admin/news/$id" $null | Out-Null
"--- cat delete with articles (expect 409)"
J DELETE "/api/admin/categories/$catId" $null | Out-Null
"--- delete news"
J DELETE "/api/admin/news/$id" $null | Out-Null
"--- contact honeypot / invalid"
J POST "/api/contact" @{ name = "Bot"; email = "b@x.com"; subject = "hello"; message = "spam spam spam spam"; website = "http://spam" } | Out-Null
J POST "/api/contact" @{ name = "x" } | Out-Null
"--- settings"
J GET "/api/admin/settings" $null | Out-Null
"--- upload bad type"
"--- inquiries"
J GET "/api/admin/inquiries" $null | Out-Null
J GET "/api/admin/advertising-inquiries" $null | Out-Null
J GET "/api/admin/media" $null | Out-Null
J GET "/api/admin/videos" $null | Out-Null

