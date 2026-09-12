% IP-TCIBC Parameter Initialization Script
% Based on: Performance Enhancement of an Interleaved Parallel Three-Coupled Inductor Boost Converter
% Run this script before starting the Simulink simulation or State-Space model

clc; clear;

%% 1. Basic System Specifications
P_out = 5000;        % Nominal Output Power (W)
V_in  = 100;         % Nominal Input Voltage (V)
V_out = 200;         % Desired Output Voltage (V)
f_sw  = 50e3;        % Switching Frequency (Hz)
T_s   = 1 / f_sw;    % Switching Period (s)

% Calculate steady-state Duty Cycle (D)
% For standard interleaved boost, V_out/V_in = 1/(1-D)
D = (V_out - V_in) / V_out; 
fprintf('Calculated Duty Cycle (D): %.2f\n', D);

% Calculate Nominal Load Resistance
R_load = (V_out^2) / P_out;
fprintf('Nominal Load Resistance (Ro): %.2f Ohms\n', R_load);

%% 2. Passive Components Design
% (Note: These values are initial estimates and can be tuned to satisfy Eq. 1 from the paper)
C_in = 470e-6;       % Input Capacitor (F)
C_out = 470e-6;      % Output Capacitor (C3) (F)

% Damping Network (to eliminate RHPZ)
C1 = 100e-6;         % Damping Capacitor 1 (F)
C2 = 10e-6;          % Damping Capacitor 2 (F)
R_d = 1.5;           % Damping Resistor (Ohms)
C_prime = (C1 * C2) / (C1 + C2); % Equivalent capacitance of the damping network

%% 3. Three-Coupled Inductor Design ("EEEE" Core)
% Self Inductances
L1 = 150e-6;         % Phase 1 Inductance (H)
L2 = 150e-6;         % Phase 2 Inductance (H) (Symmetrical: L1 = L2)
L = L1;              % Common variable used in paper's equations
L3 = 75e-6;          % Phase 3 Inductance (H)

% Coupling Coefficients (k1 < 0, k2 > 0 according to paper requirements)
k1 = -0.4;           % Coupling between L1 and L2
k2 = 0.6;            % Coupling between L1/L2 and L3

% Mutual Inductances
M1 = k1 * sqrt(L1 * L2);         % Mutual inductance between L1 and L2
M2 = k2 * sqrt(L1 * L3);         % Mutual inductance between L1 and L3 (and L2 and L3)

fprintf('Mutual Inductance M1: %.2f uH\n', M1 * 1e6);
fprintf('Mutual Inductance M2: %.2f uH\n', M2 * 1e6);

%% 4. RHPZ Elimination Condition Verification (Equation 1 Approximation)
% The paper states Io < Io3 to eliminate RHPZ.
% Let's calculate the operating current Io
I_o = V_out / R_load;
fprintf('Nominal Output Current (Io): %.2f A\n', I_o);

% We will define Io3 based on Eq (20) in the paper for exact RHPZ boundary later in control design.
% For now, ensure M1 is negative and M2 is positive as required by theory.
if M1 < 0 && M2 > 0
    disp('Status: M1 and M2 signs are correct for potential RHPZ elimination.');
else
    warning('Check k1 and k2 values! The paper requires M1 < 0 and M2 > 0.');
end

disp('Parameters initialized successfully! You can now run the Simulink model.');
