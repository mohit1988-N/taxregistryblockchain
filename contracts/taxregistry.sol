// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TaxRegistry {
    address public owner;
    
    struct Taxpayer {
        string name;
        string taxpayerID;
        uint256 income;
        uint256 taxPaid;
        bool exists;
    }
    
    mapping(string => Taxpayer) private taxpayers;
    string[] private taxpayerIDs;
    
    event TaxpayerRegistered(string indexed taxpayerID, string name, uint256 income);
    event TaxPaymentUpdated(string indexed taxpayerID, uint256 newAmount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the contract owner can perform this action");
        _;
    }
    
    modifier taxpayerExists(string memory taxpayerID) {
        require(taxpayers[taxpayerID].exists, "Taxpayer does not exist");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function registerTaxpayer(
        string memory name,
        string memory taxpayerID,
        uint256 income,
        uint256 taxPaid
    ) public onlyOwner {
        require(!taxpayers[taxpayerID].exists, "Taxpayer already exists");
        require(bytes(name).length > 0, "Name cannot be empty");
        require(bytes(taxpayerID).length > 0, "Taxpayer ID cannot be empty");
        
        taxpayers[taxpayerID] = Taxpayer({
            name: name,
            taxpayerID: taxpayerID,
            income: income,
            taxPaid: taxPaid,
            exists: true
        });
        
        taxpayerIDs.push(taxpayerID);
        
        emit TaxpayerRegistered(taxpayerID, name, income);
    }
    
    function getTaxpayer(string memory taxpayerID) 
        public 
        view 
        taxpayerExists(taxpayerID) 
        returns (string memory name, string memory id, uint256 income, uint256 taxPaid) 
    {
        Taxpayer memory taxpayer = taxpayers[taxpayerID];
        return (taxpayer.name, taxpayer.taxpayerID, taxpayer.income, taxpayer.taxPaid);
    }
    
    function updateTaxPayment(string memory taxpayerID, uint256 amount) 
        public 
        onlyOwner 
        taxpayerExists(taxpayerID) 
    {
        taxpayers[taxpayerID].taxPaid = amount;
        emit TaxPaymentUpdated(taxpayerID, amount);
    }
    
    function getAllTaxpayerIDs() public view returns (string[] memory) {
        return taxpayerIDs;
    }
    
    function getTaxpayerCount() public view returns (uint256) {
        return taxpayerIDs.length;
    }
}
