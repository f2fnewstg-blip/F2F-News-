$base = "http://localhost:3000"
$env = @{}
Get-Content .env | ForEach-Object { if ($_ -match '^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$') { $env[$Matches[1]] = $Matches[2] } }
$sess = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$csrf = (Invoke-RestMethod "$base/api/auth/csrf" -WebSession $sess).csrfToken
try { Invoke-WebRequest "$base/api/auth/callback/credentials" -Method POST -WebSession $sess -MaximumRedirection 0 -Body @{ csrfToken = $csrf; email = $env.ADMIN_EMAIL; password = $env.ADMIN_PASSWORD; json = "true" } -ErrorAction Stop | Out-Null } catch { }
function J($method, $path, $body) {
  try {
    $p = @{ Uri = "$base$path"; Method = $method; WebSession = $sess; UseBasicParsing = $true; ErrorAction = "Stop" }
    if ($body) { $p.Body = ($body | ConvertTo-Json -Depth 5 -Compress); $p.ContentType = "application/json; charset=utf-8" }
    $r = Invoke-WebRequest @p
    return @{ code = [int]$r.StatusCode; json = ($r.Content | ConvertFrom-Json) }
  } catch {
    return @{ code = [int]$_.Exception.Response.StatusCode; json = ($_.ErrorDetails.Message | ConvertFrom-Json -ErrorAction SilentlyContinue) }
  }
}
$catId = (J GET "/api/admin/categories" $null).json.items[0].id
$n = J POST "/api/admin/news" @{ title = "Smoke test article 2"; content = "<p>Hello world this is a smoke test body</p><script>alert(1)</script><div data-youtube-video><iframe src='https://www.youtube.com/embed/abc'></iframe></div>"; categoryid = $catId; status = "DRAFT"; tags = @("Smoke", "smoke", "Test") }
"create: $($n.code) tags=$($n.json.tags -join ',') content=$($n.json.content)"
$id = $n.json.id
$r = J PATCH "/api/admin/news/$id" @{ slug = "smoke-renamed-2" }
"rename: $($r.code) slug=$($r.json.slug)"
$soon = (Get-Date).ToUniversalTime().AddSeconds(3).ToString("o")
$r = J PATCH "/api/admin/news/$id" @{ status = "SCHEDULED"; scheduledat = $soon }
"schedule: $($r.code) status=$($r.json.status)"
Start-Sleep -Seconds 34
$r = J GET "/api/admin/news/$id" $null
"after: status=$($r.json.status) publishedat=$($r.json.publishedat) scheduledat=$($r.json.scheduledat)"
$r = J POST "/api/admin/news" @{ title = "ab" }
"invalid: $($r.code) $($r.json.error)"
$r = J DELETE "/api/admin/news/$id" $null
"delete: $($r.code)"
$r = J DELETE "/api/admin/news/$id" $null
"delete again: $($r.code)"

# upload tests
$png = [Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
[IO.File]::WriteAllBytes("$PWD\recycle\t.png", $png)
[IO.File]::WriteAllText("$PWD\recycle\fake.png", "not an image at all, just text content here")
foreach ($f in @("t.png", "fake.png")) {
  $out = curl.exe -s -w " [%{http_code}]" -b "NUL" -F "file=@recycle\$f;type=image/png" "$base/api/admin/upload"
  "unauth upload $f -> $out"
}
$cookie = ($sess.Cookies.GetCookies($base) | ForEach-Object { "$($_.Name)=$($_.Value)" }) -join "; "
foreach ($f in @("t.png", "fake.png")) {
  $out = curl.exe -s -w " [%{http_code}]" -H "Cookie: $cookie" -F "file=@recycle\$f;type=image/png" "$base/api/admin/upload"
  "upload $f -> $out"
}
