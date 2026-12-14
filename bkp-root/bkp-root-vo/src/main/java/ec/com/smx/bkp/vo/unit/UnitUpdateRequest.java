package ec.com.smx.bkp.vo.unit;
import jakarta.validation.constraints.*;
public record UnitUpdateRequest(@NotNull @PositiveOrZero Integer version, @NotBlank @Size(max = 100) String code,
        @NotBlank @Size(max = 200) String name, @NotNull Boolean indivisible) { }
