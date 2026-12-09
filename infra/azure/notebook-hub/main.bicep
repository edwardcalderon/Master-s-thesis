targetScope = 'resourceGroup'

@description('Azure region for the dedicated notebook server.')
@allowed([
  'chilecentral'
])
param location string

@description('Linux VM resource name.')
@minLength(3)
@maxLength(20)
param vmName string = 'thesis-notebooks'

@description('Azure for Students free-offer VM size: 2 vCPUs and 1 GiB RAM; suitable only for one lightweight active notebook user.')
@allowed([
  'Standard_B2ats_v2'
])
param vmSize string = 'Standard_B2ats_v2'

@description('Linux administrator account name.')
param adminUsername string = 'azureuser'

@description('SSH public key only. Never pass a private key.')
@secure()
param sshPublicKey string

var networkSecurityGroupName = '${vmName}-notebook-nsg'
var virtualNetworkName = '${vmName}-notebook-vnet'
var publicIpName = '${vmName}-notebook-ip'
var publicIpDnsLabel = 'thesis-notebooks-${uniqueString(resourceGroup().id)}'
var networkInterfaceName = '${vmName}-notebook-nic'
var dataDiskName = '${vmName}-workspace-data'
var keyVaultName = 'thesis-hub-${uniqueString(resourceGroup().id)}'
var subnetName = 'notebook-subnet'
var cloudInitWithBootstrap = replace(loadTextContent('./cloud-init.sh'), '__START_HUB_SCRIPT__', loadTextContent('./start-hub.sh'))
var cloudInit = replace(cloudInitWithBootstrap, '__KEY_VAULT_NAME__', keyVaultName)

resource networkSecurityGroup 'Microsoft.Network/networkSecurityGroups@2023-11-01' = {
  name: networkSecurityGroupName
  location: location
  tags: {
    project: 'master-thesis-notebook-hub'
    managedBy: 'bicep'
  }
  properties: {
    securityRules: [
      {
        name: 'allow-http-for-caddy'
        properties: {
          priority: 110
          direction: 'Inbound'
          access: 'Allow'
          protocol: 'Tcp'
          sourcePortRange: '*'
          destinationPortRange: '80'
          sourceAddressPrefix: '*'
          destinationAddressPrefix: '*'
        }
      }
      {
        name: 'allow-https-for-caddy'
        properties: {
          priority: 120
          direction: 'Inbound'
          access: 'Allow'
          protocol: 'Tcp'
          sourcePortRange: '*'
          destinationPortRange: '443'
          sourceAddressPrefix: '*'
          destinationAddressPrefix: '*'
        }
      }
    ]
  }
}

resource virtualNetwork 'Microsoft.Network/virtualNetworks@2023-11-01' = {
  name: virtualNetworkName
  location: location
  properties: {
    addressSpace: {
      addressPrefixes: ['10.43.0.0/16']
    }
    subnets: [
      {
        name: subnetName
        properties: {
          addressPrefix: '10.43.1.0/24'
          defaultOutboundAccess: true
          networkSecurityGroup: {
            id: networkSecurityGroup.id
          }
        }
      }
    ]
  }
  tags: {
    project: 'master-thesis-notebook-hub'
  }
}

resource publicIp 'Microsoft.Network/publicIPAddresses@2023-11-01' = {
  name: publicIpName
  location: location
  sku: {
    name: 'Standard'
    tier: 'Regional'
  }
  properties: {
    publicIPAllocationMethod: 'Static'
    publicIPAddressVersion: 'IPv4'
    idleTimeoutInMinutes: 15
    dnsSettings: {
      domainNameLabel: publicIpDnsLabel
    }
  }
  tags: {
    project: 'master-thesis-notebook-hub'
  }
}

resource networkInterface 'Microsoft.Network/networkInterfaces@2023-11-01' = {
  name: networkInterfaceName
  location: location
  properties: {
    ipConfigurations: [
      {
        name: 'primary'
        properties: {
          primary: true
          privateIPAllocationMethod: 'Dynamic'
          publicIPAddress: {
            id: publicIp.id
          }
          subnet: {
            id: '${virtualNetwork.id}/subnets/${subnetName}'
          }
        }
      }
    ]
  }
  tags: {
    project: 'master-thesis-notebook-hub'
  }
}

resource workspaceDisk 'Microsoft.Compute/disks@2023-10-02' = {
  name: dataDiskName
  location: location
  sku: {
    name: 'Premium_LRS'
  }
  properties: {
    creationData: {
      createOption: 'Empty'
    }
    diskSizeGB: 64
  }
  tags: {
    project: 'master-thesis-notebook-hub'
    data: 'persistent-user-workspaces'
  }
}

resource notebookVm 'Microsoft.Compute/virtualMachines@2023-09-01' = {
  name: vmName
  location: location
  properties: {
    hardwareProfile: {
      vmSize: vmSize
    }
    storageProfile: {
      imageReference: {
        publisher: 'Canonical'
        offer: 'ubuntu-24_04-lts'
        sku: 'server'
        version: 'latest'
      }
      osDisk: {
        name: '${vmName}-os'
        createOption: 'FromImage'
        diskSizeGB: 64
        managedDisk: {
          storageAccountType: 'Premium_LRS'
        }
        deleteOption: 'Delete'
      }
      dataDisks: [
        {
          lun: 0
          name: dataDiskName
          createOption: 'Attach'
          caching: 'None'
          managedDisk: {
            id: workspaceDisk.id
          }
          deleteOption: 'Detach'
        }
      ]
    }
    osProfile: {
      computerName: vmName
      adminUsername: adminUsername
      customData: base64(cloudInit)
      linuxConfiguration: {
        disablePasswordAuthentication: true
        provisionVMAgent: true
        ssh: {
          publicKeys: [
            {
              path: '/home/${adminUsername}/.ssh/authorized_keys'
              keyData: sshPublicKey
            }
          ]
        }
      }
    }
    networkProfile: {
      networkInterfaces: [
        {
          id: networkInterface.id
          properties: {
            primary: true
          }
        }
      ]
    }
    diagnosticsProfile: {
      bootDiagnostics: {
        enabled: true
      }
    }
  }
  identity: {
    type: 'SystemAssigned'
  }
  tags: {
    project: 'master-thesis-notebook-hub'
    data: 'private-notebook-workspaces'
  }
}

resource keyVault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: keyVaultName
  location: location
  properties: {
    tenantId: subscription().tenantId
    sku: {
      family: 'A'
      name: 'standard'
    }
    enableRbacAuthorization: true
    publicNetworkAccess: 'Enabled'
  }
  tags: {
    project: 'master-thesis-notebook-hub'
    data: 'authentication-secrets'
  }
}

var keyVaultSecretsUserRoleId = '4633458b-17de-408a-b874-0445c86b69e6'

resource notebookVmKeyVaultReadRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(keyVault.id, notebookVm.id, keyVaultSecretsUserRoleId)
  scope: keyVault
  properties: {
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', keyVaultSecretsUserRoleId)
    principalId: notebookVm.identity.principalId
    principalType: 'ServicePrincipal'
  }
}

output vmName string = notebookVm.name
output publicIp string = publicIp.properties.ipAddress
output publicFqdn string = publicIp.properties.dnsSettings.fqdn
output persistentDiskName string = workspaceDisk.name
output keyVaultName string = keyVault.name
