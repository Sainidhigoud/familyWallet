package com.healthwallet.healthwallet_backend.appointment;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    // Create Appointment
    public Appointment saveAppointment(Appointment appointment) {
        return appointmentRepository.save(appointment);
    }

    // Get All Appointments
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    // Get Appointment By ID
    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id).orElse(null);
    }

    // Update Appointment
public Appointment updateAppointment(Long id, Appointment updatedAppointment) {

    Appointment appointment =
            appointmentRepository.findById(id).orElse(null);

    if (appointment != null) {

        appointment.setPatientName(updatedAppointment.getPatientName());
        appointment.setDoctorName(updatedAppointment.getDoctorName());
        appointment.setAppointmentDate(updatedAppointment.getAppointmentDate());
        appointment.setAppointmentTime(updatedAppointment.getAppointmentTime());
        appointment.setStatus(updatedAppointment.getStatus());

        return appointmentRepository.save(appointment);
    }

    return null;
}

    // Delete Appointment
    public String deleteAppointment(Long id) {

        if (appointmentRepository.existsById(id)) {
            appointmentRepository.deleteById(id);
            return "Appointment Deleted Successfully!";
        }

        return "Appointment Not Found!";
    }
}