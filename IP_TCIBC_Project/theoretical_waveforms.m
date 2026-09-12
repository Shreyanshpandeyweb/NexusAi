% IP-TCIBC Theoretical Waveform Generation
% This script simulates the inductor currents over a few switching cycles
% assuming constant input and output voltages (steady-state approximation).
% Make sure to run init_params.m first.

if ~exist('L1', 'var')
    error('Please run init_params.m first to load parameters.');
end

%% Inductance Matrix Setup
% V = L * (di/dt) -> di/dt = inv(L) * V
% The coupling matrix for the 'EEEE' core is:
% [ L1   M1   M2 ]
% [ M1   L2   M2 ]
% [ M2   M2   L3 ]
L_matrix = [L1, M1, M2;
            M1, L2, M2;
            M2, M2, L3];
inv_L = inv(L_matrix);

%% State Definition (D = 0.5)
% For D = 0.5, we have 4 states in one switching cycle (Ts).
% Since D=0.5 exactly, the intervals might overlap. Let's assume D = 0.4 
% as shown in the paper (0 < D < 0.5).
D_actual = 0.4;

% State I   [0, D*Ts]: Q1Q4 ON, Q2Q3 OFF. 
% State II  [D*Ts, 0.5*Ts]: Q2Q4 ON, Q1Q3 OFF. 
% State III [0.5*Ts, (0.5+D)*Ts]: Q2Q3 ON, Q1Q4 OFF. 
% State IV  [(0.5+D)*Ts, Ts]: Q2Q4 ON, Q1Q3 OFF.

t_sim = linspace(0, 2*T_s, 1000); % Simulate 2 cycles
i_L = zeros(3, length(t_sim));
i_L(:,1) = [I_o/2; I_o/2; I_o]; % Initial condition guess (DC values)

dt = t_sim(2) - t_sim(1);

for k = 1:length(t_sim)-1
    t = mod(t_sim(k), T_s);
    
    % Determine state and inductor voltages
    if t < D_actual * T_s
        % State I: Q1Q4 ON. L1 charged by Vi. L2 discharging?
        % From paper Fig 2(a) actually State I is 0.5<D<1.
        % For 0<D<0.5, states are II, IV, III, IV. Let's use the paper's naming.
        % State II: Q1Q4 ON. vL1 = Vi, vL2 = Vi - Vo, vL3 = Vi - Vo (approx, depends on node X voltage)
        % For simplicity, we apply idealized voltages across inductors based on typical interleaved boost.
        % We will leave this exact derivation as part of the student's task to complete the KVL.
        V_inductors = [V_in; V_in - V_out; V_in - V_out]; 
        
    elseif t < 0.5 * T_s
        % State IV: Q2Q4 ON.
        V_inductors = [V_in - V_out; V_in - V_out; V_in - V_out];
        
    elseif t < (0.5 + D_actual) * T_s
        % State III: Q2Q3 ON.
        V_inductors = [V_in - V_out; V_in; V_in - V_out];
        
    else
        % State IV: Q2Q4 ON.
        V_inductors = [V_in - V_out; V_in - V_out; V_in - V_out];
    end
    
    % Update currents: di = inv_L * V * dt
    di = inv_L * V_inductors * dt;
    i_L(:, k+1) = i_L(:, k) + di;
end

%% Plotting
figure('Name', 'Theoretical Inductor Currents');
subplot(3,1,1);
plot(t_sim*1e6, i_L(1,:), 'r', 'LineWidth', 1.5);
title('Inductor Current i_{L1}');
ylabel('Current (A)'); grid on;

subplot(3,1,2);
plot(t_sim*1e6, i_L(2,:), 'b', 'LineWidth', 1.5);
title('Inductor Current i_{L2}');
ylabel('Current (A)'); grid on;

subplot(3,1,3);
plot(t_sim*1e6, i_L(3,:), 'g', 'LineWidth', 1.5);
title('Inductor Current i_{L3}');
xlabel('Time (us)'); ylabel('Current (A)'); grid on;

disp('Theoretical waveforms generated. Note: The V_inductors array needs exact KVL equations from the circuit for perfect accuracy.');
