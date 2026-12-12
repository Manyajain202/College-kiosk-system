$projectDir = "C:\Users\MANYA D\OneDrive\bmsccm123_kiosk"
$backendDir = Join-Path $projectDir "backend"

function Test-BackendPort {
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect("127.0.0.1", 5000, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne(300, $false)
    if ($ok -and $client.Connected) {
      $client.Close()
      return $true
    }
    $client.Close()
  } catch {}
  return $false
}

function Test-BackendProcessRunning {
  try {
    $procs = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue
    foreach ($p in $procs) {
      if ($p.CommandLine -and $p.CommandLine -like "*server.js*") {
        return $true
      }
    }
  } catch {}
  return $false
}

if (-not (Test-BackendPort) -and -not (Test-BackendProcessRunning)) {
  Start-Process -FilePath "cmd.exe" -ArgumentList "/k node server.js" -WorkingDirectory $backendDir -WindowStyle Minimized
}

for ($i = 0; $i -lt 30; $i++) {
  if (Test-BackendPort) { break }
  Start-Sleep -Milliseconds 500
}

$edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$chromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$appUrl = "http://localhost:5000"

if (Test-Path $edgePath) {
  Start-Process $edgePath -ArgumentList "--app=$appUrl", "--window-size=1280,820"
} elseif (Test-Path $chromePath) {
  Start-Process $chromePath -ArgumentList "--app=$appUrl", "--window-size=1280,820"
} else {
  Start-Process $appUrl
}
