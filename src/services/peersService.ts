import { Peer } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Peers Service
 * In-memory storage for peers
 * TODO: Replace with database implementation
 * TODO: Integrate with WireGuard via SSH
 */
class PeersService {
  private peers: Map<string, Peer> = new Map();

  /**
   * Generate WireGuard config stub
   * TODO: Replace with real WireGuard config generation via SSH
   */
  private generateConfigStub(name: string, userId: number): string {
    // This is a stub - in real implementation, this would:
    // 1. Generate private/public key pair
    // 2. Create WireGuard config file on VDS via SSH
    // 3. Add peer to WireGuard interface
    // 4. Return actual config content
    
    const stubConfig = `[Interface]
PrivateKey = STUB_PRIVATE_KEY_${name}
Address = 10.0.0.${userId % 255}/32
DNS = 8.8.8.8

[Peer]
PublicKey = STUB_SERVER_PUBLIC_KEY
Endpoint = your.vds.host:51820
AllowedIPs = 0.0.0.0/0
PersistentKeepalive = 25
`;

    return stubConfig;
  }

  /**
   * Create a new peer for user
   * TODO: Add real WireGuard peer creation via SSH
   */
  createPeer(userId: number, name: string): Peer {
    const peer: Peer = {
      id: uuidv4(),
      name,
      userId,
      config: this.generateConfigStub(name, userId),
      createdAt: new Date(),
    };

    this.peers.set(peer.id, peer);
    
    // TODO: Real implementation would:
    // 1. SSH to VDS
    // 2. Generate WireGuard keys: wg genkey | wg pubkey
    // 3. Add peer to WireGuard config: wg set wg0 peer <public_key> allowed-ips <ip>
    // 4. Save config to file
    // 5. Reload WireGuard: wg-quick down wg0 && wg-quick up wg0
    
    return peer;
  }

  /**
   * Get peer by ID
   */
  getPeer(peerId: string): Peer | undefined {
    return this.peers.get(peerId);
  }

  /**
   * Get all peers for a user
   */
  getUserPeers(userId: number): Peer[] {
    return Array.from(this.peers.values()).filter(
      peer => peer.userId === userId
    );
  }

  /**
   * Get all peers
   */
  getAllPeers(): Peer[] {
    return Array.from(this.peers.values());
  }

  /**
   * Delete peer by ID
   * Returns true if peer was deleted, false if not found
   * TODO: Add real WireGuard peer deletion via SSH
   */
  deletePeer(peerId: string): boolean {
    const peer = this.peers.get(peerId);
    if (!peer) {
      return false;
    }

    this.peers.delete(peerId);
    
    // TODO: Real implementation would:
    // 1. SSH to VDS
    // 2. Remove peer from WireGuard: wg set wg0 peer <public_key> remove
    // 3. Update WireGuard config file
    // 4. Reload WireGuard: wg-quick down wg0 && wg-quick up wg0
    
    return true;
  }

  /**
   * Delete all peers for a user
   * TODO: Add real WireGuard peer deletion via SSH
   */
  deleteUserPeers(userId: number): void {
    const userPeers = this.getUserPeers(userId);
    userPeers.forEach(peer => {
      this.deletePeer(peer.id);
    });
  }

  /**
   * Check if peer exists
   */
  peerExists(peerId: string): boolean {
    return this.peers.has(peerId);
  }
}

export const peersService = new PeersService();

