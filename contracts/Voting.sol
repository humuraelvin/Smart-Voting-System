// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {
    // Structure for Candidate
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    // State variables
    address public owner;
    mapping(uint256 => Candidate) public candidates;
    mapping(address => bool) public hasVoted;
    uint256 public candidatesCount;
    bool public votingOpen;

    // Events
    event CandidateAdded(uint256 candidateId, string name);
    event VoteCast(address voter, uint256 candidateId);
    event VotingStatusChanged(bool isOpen);

    // Constructor
    constructor() {
        owner = msg.sender;
        votingOpen = false;
    }

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can call this function");
        _;
    }

    modifier votingIsOpen() {
        require(votingOpen, "Voting is not open");
        _;
    }

    // Functions
    function addCandidate(string memory _name) public onlyOwner {
        candidatesCount++;
        candidates[candidatesCount] = Candidate(candidatesCount, _name, 0);
        emit CandidateAdded(candidatesCount, _name);
    }

    function vote(uint256 _candidateId) public votingIsOpen {
        // Check if the voter has already voted
        require(!hasVoted[msg.sender], "You have already voted");
        
        // Check if the candidate exists
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");

        // Record the vote
        hasVoted[msg.sender] = true;
        candidates[_candidateId].voteCount++;

        // Emit event
        emit VoteCast(msg.sender, _candidateId);
    }

    function startVoting() public onlyOwner {
        require(!votingOpen, "Voting is already open");
        votingOpen = true;
        emit VotingStatusChanged(true);
    }

    function endVoting() public onlyOwner {
        require(votingOpen, "Voting is already closed");
        votingOpen = false;
        emit VotingStatusChanged(false);
    }

    function getCandidate(uint256 _candidateId) public view returns (uint256 id, string memory name, uint256 voteCount) {
        require(_candidateId > 0 && _candidateId <= candidatesCount, "Invalid candidate");
        Candidate memory candidate = candidates[_candidateId];
        return (candidate.id, candidate.name, candidate.voteCount);
    }

    function getCandidatesCount() public view returns (uint256) {
        return candidatesCount;
    }

    function getVotingStatus() public view returns (bool) {
        return votingOpen;
    }

    function getHasVoted(address _voter) public view returns (bool) {
        return hasVoted[_voter];
    }
}
