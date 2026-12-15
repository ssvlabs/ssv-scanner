"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClusterScanner = void 0;
const tslib_1 = require("tslib");
const ethers_1 = require("ethers");
const cli_progress_1 = tslib_1.__importDefault(require("cli-progress"));
const contract_provider_1 = require("../contract.provider");
const BaseScanner_1 = require("../BaseScanner");
class ClusterScanner extends BaseScanner_1.BaseScanner {
    async run(operatorIds, isCli) {
        const validOperatorIds = Array.isArray(operatorIds) && this._isValidOperatorIds(operatorIds.length);
        if (!validOperatorIds) {
            throw Error('Comma-separated list of operator IDs. The amount must be 3f+1 compatible.');
        }
        operatorIds = [...operatorIds].sort((a, b) => a - b);
        if (isCli) {
            console.log('\nScanning blockchain...');
            this.progressBar = new cli_progress_1.default.SingleBar({}, cli_progress_1.default.Presets.shades_classic);
        }
        try {
            return await this._getClusterSnapshot(operatorIds, isCli);
        }
        finally {
            // Stop the bar on errors too: a running bar keeps the process alive in a terminal
            isCli && this.progressBar.stop();
        }
    }
    async _getClusterSnapshot(operatorIds, isCli) {
        const { contractAddress, abi, genesisBlock } = (0, contract_provider_1.getContractSettings)(this.params.network);
        if (isCli) {
            console.log(`\nUsing contract address: ${contractAddress}`);
            console.log(`Genesis block: ${genesisBlock}`);
            console.log(`Network: ${this.params.network}`);
            console.log(`Owner address: ${this.params.ownerAddress}`);
            console.log(`Operator IDs: ${operatorIds.join(',')}`);
        }
        let latestBlockNumber;
        const provider = new ethers_1.ethers.JsonRpcProvider(this.params.nodeUrl);
        try {
            latestBlockNumber = await provider.getBlockNumber();
        }
        catch (err) {
            throw new Error('Could not access the provided node endpoint: ' + err);
        }
        const contract = new ethers_1.ethers.Contract(contractAddress, abi, provider);
        try {
            // Verify contract is valid by calling getVersion() instead of owner()
            await contract.getVersion();
        }
        catch (err) {
            throw new Error('Could not find any cluster snapshot from the provided contract address: ' + err);
        }
        let step = this.MONTH;
        let clusterSnapshot;
        let biggestBlockNumber = 0;
        const eventsList = ['ClusterDeposited', 'ClusterWithdrawn', 'ClusterReactivated', 'ValidatorRemoved', 'ValidatorAdded', 'ClusterLiquidated', 'ClusterBalanceUpdated', 'ClusterMigratedToETH'];
        isCli && this.progressBar.start(latestBlockNumber, genesisBlock);
        const operatorIdsAsString = JSON.stringify(operatorIds);
        let prevProgressBarState = genesisBlock;
        for (let startBlock = latestBlockNumber; startBlock >= genesisBlock && !clusterSnapshot; startBlock -= step) {
            const endBlock = Math.max(startBlock - step + 1, genesisBlock);
            try {
                const filter = {
                    address: contractAddress,
                    fromBlock: endBlock,
                    toBlock: startBlock,
                    topics: [null, ethers_1.ethers.zeroPadValue(this.params.ownerAddress, 32)],
                };
                const logs = await provider.getLogs(filter);
                const parsedLogs = logs
                    .map((log) => {
                    try {
                        return {
                            event: contract.interface.parseLog(log),
                            blockNumber: log.blockNumber,
                            transactionIndex: log.transactionIndex,
                            logIndex: log.index
                        };
                    }
                    catch (e) {
                        return null;
                    }
                })
                    .filter((parsedLog) => parsedLog !== null);
                const res = parsedLogs
                    .filter((parsedLog) => parsedLog.event && eventsList.includes(parsedLog.event.name))
                    .filter((parsedLog) => {
                    const operatorIds = parsedLog.event?.args?.operatorIds;
                    if (!operatorIds || !Array.isArray(operatorIds)) {
                        return false;
                    }
                    return JSON.stringify(operatorIds.map((bigIntOpId) => Number(bigIntOpId))) === operatorIdsAsString;
                })
                    .sort((a, b) => {
                    if (b.blockNumber === a.blockNumber) {
                        if (b.transactionIndex === a.transactionIndex) {
                            return b.logIndex - a.logIndex;
                        }
                        else {
                            return b.transactionIndex - a.transactionIndex;
                        }
                    }
                    else {
                        return b.blockNumber - a.blockNumber;
                    }
                });
                if (res.length > 0) {
                    clusterSnapshot = res[0].event?.args.cluster;
                }
            }
            catch (e) {
                if (step === this.MONTH) {
                    step = this.WEEK;
                    startBlock += this.WEEK;
                }
                else if (step === this.WEEK) {
                    step = this.DAY;
                    startBlock += this.DAY;
                }
                else if (step === this.DAY) {
                    step = this.SECONDS;
                    startBlock += this.SECONDS;
                }
                else if (step === this.SECONDS) {
                    step = this.MILISECONDS;
                    startBlock += this.MILISECONDS;
                }
                else {
                    throw new Error(e);
                }
            }
            prevProgressBarState += step;
            isCli && this.progressBar.update(prevProgressBarState, latestBlockNumber);
        }
        isCli && this.progressBar.update(latestBlockNumber, latestBlockNumber);
        clusterSnapshot = clusterSnapshot || ['0', '0', '0', true, '0'];
        return {
            payload: {
                'Owner': this.params.ownerAddress,
                'Operators': operatorIds.join(','),
                'Block': biggestBlockNumber || latestBlockNumber,
                'Data': clusterSnapshot.join(',')
            },
            cluster: {
                validatorCount: Number(clusterSnapshot[0]),
                networkFeeIndex: clusterSnapshot[1].toString(),
                index: clusterSnapshot[2].toString(),
                active: clusterSnapshot[3],
                balance: clusterSnapshot[4].toString()
            }
        };
    }
    _isValidOperatorIds(operatorsLength) {
        return !(operatorsLength < 4 || operatorsLength > 13 || operatorsLength % 3 != 1);
    }
}
exports.ClusterScanner = ClusterScanner;
//# sourceMappingURL=ClusterScanner.js.map