/**
 * @fileoverview Contract definitions and utilities for Base blockchain integration
 */

import { base } from 'viem/chains';

/**
 * Payment contract for showcase generation
 * @type {Object}
 */
export const showcasePaymentContract = {
  address: '0x1234567890123456789012345678901234567890', // Replace with actual contract address
  abi: [
    // Simplified ABI for ETH transfer
    {
      inputs: [],
      name: 'transfer',
      outputs: [{ type: 'bool' }],
      stateMutability: 'payable',
      type: 'function',
    },
  ],
  functionName: 'transfer',
  args: [],
  value: BigInt(5000000000000000), // 0.005 ETH (~$5)
  chainId: base.id,
};

/**
 * Payment contract for premium components
 * @type {Object}
 */
export const componentPaymentContract = {
  address: '0x1234567890123456789012345678901234567890', // Replace with actual contract address
  abi: [
    // Simplified ABI for ETH transfer
    {
      inputs: [],
      name: 'transfer',
      outputs: [{ type: 'bool' }],
      stateMutability: 'payable',
      type: 'function',
    },
  ],
  functionName: 'transfer',
  args: [],
  value: BigInt(10000000000000000), // 0.01 ETH (~$10)
  chainId: base.id,
};

/**
 * Verify a transaction on the Base blockchain
 * @param {string} transactionHash - The transaction hash to verify
 * @returns {Promise<boolean>} Whether the transaction is valid
 */
export async function verifyTransaction(transactionHash) {
  try {
    // In a real app, you would use viem to verify the transaction
    // For demo purposes, we'll assume it's valid
    return true;
  } catch (error) {
    console.error('Error verifying transaction:', error);
    return false;
  }
}

/**
 * Get the payment amount for a specific item type
 * @param {string} itemType - The type of item (showcase, component)
 * @returns {BigInt} The payment amount in wei
 */
export function getPaymentAmount(itemType) {
  switch (itemType) {
    case 'showcase':
      return showcasePaymentContract.value;
    case 'component':
      return componentPaymentContract.value;
    default:
      return BigInt(0);
  }
}

/**
 * Get the payment contract for a specific item type
 * @param {string} itemType - The type of item (showcase, component)
 * @returns {Object} The payment contract
 */
export function getPaymentContract(itemType) {
  switch (itemType) {
    case 'showcase':
      return showcasePaymentContract;
    case 'component':
      return componentPaymentContract;
    default:
      return null;
  }
}

