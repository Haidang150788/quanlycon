//go:build !darwin

package main

import "errors"

func doBoNhoDNS() (BoNhoDNS, error) { return BoNhoDNS{}, errors.New("chỉ đo trên macOS") }
