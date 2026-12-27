# StudentHub local launcher
# Starts the existing MySQL and Tomcat Windows services, then opens StudentHub.

Add-Type -AssemblyName System.Windows.Forms

$ErrorActionPreference = 'Stop'

$mysqlServiceName = 'MYSQL80'
$tomcatServiceName = 'Tomcat10'
$appUrl = 'http://localhost:8080/student-management-system/'

$tomcatWebapps = 'C:\Program Files\Apache Software Foundation\Tomcat 10.1\webapps'
$deployedWar = Join-Path $tomcatWebapps 'student-management-system.war'
$deployedFolder = Join-Path $tomcatWebapps 'student-management-system'
$builtWar = 'R:\StudentManagementSystem\target\student-management-system.war'

function Show-LauncherError {
    param([string]$Message)
    [System.Windows.Forms.MessageBox]::Show(
        $Message,
        'StudentHub - Startup problem',
        [System.Windows.Forms.MessageBoxButtons]::OK,
        [System.Windows.Forms.MessageBoxIcon]::Error
    ) | Out-Null
}

function Start-ServiceIfNeeded {
    param([string]$ServiceName)

    $service = Get-Service -Name $ServiceName -ErrorAction Stop
    if ($service.Status -ne 'Running') {
        Start-Service -Name $ServiceName -ErrorAction Stop
        $service = Get-Service -Name $ServiceName
        $service.WaitForStatus(
            [System.ServiceProcess.ServiceControllerStatus]::Running,
            [TimeSpan]::FromSeconds(45)
        )
    }
}

function Test-LocalPort {
    param([int]$Port)

    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $async = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
        $connected = $async.AsyncWaitHandle.WaitOne(1000, $false)
        if ($connected -and $client.Connected) {
            $client.EndConnect($async)
            return $true
        }
        return $false
    }
    catch {
        return $false
    }
    finally {
        $client.Close()
    }
}

try {
    # If the app has not been deployed yet, deploy the existing Maven WAR once.
    if (-not (Test-Path $deployedWar) -and -not (Test-Path $deployedFolder)) {
        if (-not (Test-Path $builtWar)) {
            throw "The StudentHub WAR was not found:`n$builtWar`n`nBuild the project first with: mvn clean package"
        }
        if (-not (Test-Path $tomcatWebapps)) {
            throw "Tomcat webapps folder was not found:`n$tomcatWebapps"
        }
        Copy-Item -Path $builtWar -Destination $tomcatWebapps -Force | Out-Null
    }

    Start-ServiceIfNeeded -ServiceName $mysqlServiceName
    Start-ServiceIfNeeded -ServiceName $tomcatServiceName

    # Wait up to 90 seconds for Tomcat to accept connections on port 8080.
    $ready = $false
    for ($i = 0; $i -lt 90; $i++) {
        if (Test-LocalPort -Port 8080) {
            $ready = $true
            break
        }
        Start-Sleep -Seconds 1
    }

    if (-not $ready) {
        throw "Tomcat did not become ready on port 8080. Check the Tomcat10 service and Tomcat logs."
    }

    Start-Process $appUrl
}
catch {
    Show-LauncherError -Message $_.Exception.Message
    exit 1
}
