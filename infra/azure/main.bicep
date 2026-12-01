targetScope = 'subscription'

@description('Dedicated resource group for the thesis app VM and its network/data resources.')
@minLength(3)
@maxLength(90)
param resourceGroupName string

@description('Azure region supported by the student subscription.')
param location string

@description('Linux VM resource name.')
@minLength(3)
@maxLength(20)
param vmName string

@description('Azure VM SKU. Standard_B2s is the low-cost default for one VM hosting PocketBase and the static app.')
param vmSize string = 'Standard_B2s'

@description('Linux administrator SSH public key. Pass a public key only; never pass the private key.')
@secure()
param sshPublicKey string

@description('Public IPv4 CIDR allowed to reach SSH, for example 203.0.113.42/32.')
param adminSourceCidr string

@description('DNS hostname that will point to the VM public IP, for example app.example.edu.')
param appDomain string

@description('Email address Caddy will use for HTTPS certificate notices.')
param acmeEmail string

@description('Linux administrator account name.')
param adminUsername string = 'azureuser'

var keyVaultName = 'kvtesis${uniqueString(subscription().id, resourceGroupName, vmName)}'

resource platformResourceGroup 'Microsoft.Resources/resourceGroups@2022-09-01' = {
  name: resourceGroupName
  location: location
  tags: {
    project: 'master-thesis-app'
    managedBy: 'bicep'
  }
}

module platform './vm.bicep' = {
  name: 'thesis-platform-${uniqueString(platformResourceGroup.id)}'
  scope: platformResourceGroup
  params: {
    location: location
    vmName: vmName
    vmSize: vmSize
    adminUsername: adminUsername
    sshPublicKey: sshPublicKey
    adminSourceCidr: adminSourceCidr
    appDomain: appDomain
    acmeEmail: acmeEmail
    keyVaultName: keyVaultName
  }
}

output resourceGroupName string = platformResourceGroup.name
output vmName string = vmName
output publicIp string = platform.outputs.publicIp
output keyVaultName string = keyVaultName
