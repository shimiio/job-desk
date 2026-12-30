namespace JobDesk.Api.Models;

// Stored by name, so members can be reordered freely, but renaming one needs a data migration.

public enum Status { Saved, Applied, Screening, Interview, Offer, Rejected }

public enum WorkFormat { Remote, Hybrid, OnSite }

public enum Language { De, En }

public enum Requirement { De, En, Both }

public enum EventType { Created, Status, Note, Done }
