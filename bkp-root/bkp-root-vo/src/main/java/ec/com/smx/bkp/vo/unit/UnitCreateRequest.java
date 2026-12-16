package ec.com.smx.bkp.vo.unit;
import jakarta.validation.constraints.*;
import java.util.UUID;
public record UnitCreateRequest(@NotNull UUID enterpriseId, @NotBlank @Size(max = 100) String code,
        @NotBlank @Size(max = 200) String name, @NotNull Boolean indivisible) { }
