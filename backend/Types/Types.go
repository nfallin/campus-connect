package Types

import (
	"bytes"
	"encoding/json"
	"time"
)

type RegisterUserRequest struct {
	Username string `json:"username" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type UpdateUserRequest struct {
	Username *string `json:"username"`
	Email    *string `json:"email"`
}

type LoginUserRequest struct {
	Identifier string `json:"identifier" binding:"required"`
	Password   string `json:"password" binding:"required,min=8"`
}

type UserResponse struct {
	ID       int    `json:"id"`
	Username string `json:"username"`
	Email    string `json:"email"`
}

type AuthResponse struct {
	User  UserResponse `json:"user"`
	Token string       `json:"token"`
}

type CreateEventRequest struct {
	Name         string          `json:"name" binding:"required"`
	DateTime     time.Time       `json:"dateTime" binding:"required"`
	EndDateTime  *time.Time      `json:"endDateTime"`
	Interests    []EventInterest `json:"interests"`
	Location     string          `json:"location" binding:"required"`
	ClubName     string          `json:"clubName"`
	Description  string          `json:"description" binding:"required"`
	ContactEmail string          `json:"contactEmail"`
	WebsiteURL   string          `json:"websiteURL"`
}

type UpdateEventRequest struct {
	Name         *string           `json:"name"`
	DateTime     *time.Time        `json:"dateTime"`
	EndDateTime  *OptionalDateTime `json:"endDateTime,omitempty"`
	Interests    *[]EventInterest  `json:"interests"`
	Location     *string           `json:"location"`
	ClubName     *string           `json:"clubName"`
	Description  *string           `json:"description"`
	ContactEmail *string           `json:"contactEmail"`
	WebsiteURL   *string           `json:"websiteURL"`
}

type OptionalDateTime struct {
	Value *time.Time
	Set   bool
}

func (value *OptionalDateTime) UnmarshalJSON(data []byte) error {
	value.Set = true
	if bytes.Equal(bytes.TrimSpace(data), []byte("null")) {
		value.Value = nil
		return nil
	}
	if string(bytes.TrimSpace(data)) == `""` {
		value.Value = nil
		return nil
	}

	var dateTime time.Time
	if err := json.Unmarshal(data, &dateTime); err != nil {
		return err
	}
	value.Value = &dateTime
	return nil
}

type EventResponse struct {
	ID            int             `json:"id"`
	Pending       bool            `json:"pending"`
	Name          string          `json:"name"`
	DateTime      time.Time       `json:"dateTime"`
	EndDateTime   *time.Time      `json:"endDateTime,omitempty"`
	Interests     []EventInterest `json:"interests"`
	Location      string          `json:"location"`
	ClubName      string          `json:"clubName"`
	Description   string          `json:"description"`
	Host          *UserResponse   `json:"host,omitempty"`
	ContactEmail  string          `json:"contactEmail"`
	WebsiteURL    string          `json:"websiteURL"`
	AttendeeCount int             `json:"attendeeCount"`
	HostUserID    int             `json:"hostUserId"`
	HasImage      bool            `json:"hasImage"`
}

type EventInterest string

const (
	EventInterestCareer          EventInterest = "Career"
	EventInterestSports          EventInterest = "Sports"
	EventInterestOutdoors        EventInterest = "Outdoors"
	EventInterestComputerScience EventInterest = "Computer Science"
	EventInterestArtsAndCrafts   EventInterest = "Arts & Crafts"
	EventInterestFood            EventInterest = "Food"
	EventInterestSocial          EventInterest = "Social"
	EventInterestSpeaker         EventInterest = "Speaker"
	EventInterestPerformance     EventInterest = "Performance"
	EventInterestVolunteering    EventInterest = "Volunteering"
)

var eventInterests = [...]EventInterest{
	EventInterestCareer,
	EventInterestSports,
	EventInterestOutdoors,
	EventInterestComputerScience,
	EventInterestArtsAndCrafts,
	EventInterestFood,
	EventInterestSocial,
	EventInterestSpeaker,
	EventInterestPerformance,
	EventInterestVolunteering,
}

func AllEventInterests() []EventInterest {
	return append([]EventInterest(nil), eventInterests[:]...)
}

func IsValidEventInterest(interest EventInterest) bool {
	for _, validInterest := range eventInterests {
		if interest == validInterest {
			return true
		}
	}
	return false
}

type EventFilters struct {
	StartDate    *time.Time
	EndDate      *time.Time
	ClubName     string
	Location     string
	HostUserID   *int
	ViewerUserID *int
}

type ErrorResponse struct {
	Message string `json:"message"`
}
